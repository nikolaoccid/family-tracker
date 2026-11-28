import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, getSchemaPath, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import type { ReferenceObject, SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { ErrorResponse } from '../common/errors/error.response';

type Schema = SchemaObject | ReferenceObject;

const isReference = (schema: Schema | undefined): schema is ReferenceObject => !!schema && '$ref' in schema;

/** Every operation can fail with the one error body. */
function documentErrors(document: OpenAPIObject): void {
  for (const path of Object.values(document.paths)) {
    for (const operation of Object.values(path) as { responses: object }[]) {
      Object.assign(operation.responses, {
        default: {
          description: 'Error',
          content: { 'application/json': { schema: { $ref: getSchemaPath(ErrorResponse) } } },
        },
      });
    }
  }
}

/**
 * The entities double as response shapes. Two things about them are only known from how they are loaded:
 * a relation (a property pointing at another entity) is present only when the endpoint loads it, and then
 * only with the fields that endpoint selects; a nullable column comes back as null. The document says so:
 * relations are optional, nullable objects, and nullable columns are nullable.
 */
function documentEntityLoading(document: OpenAPIObject): void {
  const schemas = document.components?.schemas ?? {};
  const entityName = (schema: Schema | undefined): string | undefined => {
    if (!isReference(schema)) return undefined;
    const name = schema.$ref.split('/').pop() ?? '';
    const target = schemas[name];
    return target && !isReference(target) && target.type === 'object' ? name : undefined;
  };
  const loaded = (name: string): SchemaObject => ({
    type: 'object',
    nullable: true,
    additionalProperties: true,
    description: `${name}, with the fields the endpoint loads`,
  });
  for (const schema of Object.values(schemas)) {
    if (isReference(schema) || !schema.properties) continue;
    const optional = new Set<string>();
    for (const [name, property] of Object.entries(schema.properties)) {
      const single = entityName(property);
      const many = isReference(property) ? undefined : entityName(property.items);
      if (single) schema.properties[name] = loaded(single);
      else if (many) (schema.properties[name] as SchemaObject).items = loaded(many);
      else if (!isReference(property) && !schema.required?.includes(name)) property.nullable = true;
      if (single || many) optional.add(name);
    }
    if (optional.size) schema.required = (schema.required ?? []).filter((name) => !optional.has(name));
    if (!schema.required?.length) delete schema.required;
  }
}

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const options = new DocumentBuilder()
    .setTitle('Family Tracker API')
    .setDescription('Location sharing for families: safe zones, alerts, privacy schedules and chat.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, options, { extraModels: [ErrorResponse] });
  documentErrors(document);
  documentEntityLoading(document);
  return document;
}

export function setupSwagger(app: INestApplication): void {
  SwaggerModule.setup('/', app, buildOpenApiDocument(app), { swaggerOptions: { persistAuthorization: true } });
}
