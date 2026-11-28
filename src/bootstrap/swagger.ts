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

const LOADED = 'Loaded';
const ref = (name: string): ReferenceObject => ({ $ref: `#/components/schemas/${name}` });

/**
 * The entities double as response shapes. Two things about them are only known from how they are loaded:
 * a relation (a property pointing at another entity) is present only when the endpoint loads it, and then only
 * with the fields that endpoint selects; a nullable column comes back as null. The document says so: a relation
 * is optional, nullable and typed as `<Entity>Loaded` (the same properties, none required), and nullable
 * columns are nullable.
 */
function documentEntityLoading(document: OpenAPIObject): void {
  const schemas = document.components?.schemas ?? {};
  const isEntity = (name: string): boolean => {
    const target = schemas[name];
    return !!target && !isReference(target) && target.type === 'object';
  };
  const nameOf = (schema: Schema | undefined): string | undefined => {
    // the plugin writes a required relation as `{ type: 'object', allOf: [ref] }`, an optional one as the bare ref
    const target = schema && !isReference(schema) && schema.allOf?.length === 1 ? schema.allOf[0] : schema;
    const name = isReference(target) ? target.$ref.split('/').pop() : undefined;
    return name && isEntity(name) ? name : undefined;
  };
  const related = new Set<string>();
  for (const schema of Object.values(schemas)) {
    if (isReference(schema) || !schema.properties) continue;
    const relations = new Set<string>();
    for (const [name, property] of Object.entries(schema.properties)) {
      const single = nameOf(property);
      const many = isReference(property) ? undefined : nameOf(property.items);
      const target = single ?? many;
      if (target) {
        related.add(target);
        relations.add(name);
        const loaded = ref(target + LOADED);
        schema.properties[name] = single ? { nullable: true, allOf: [loaded] } : { type: 'array', items: loaded };
      } else if (!isReference(property) && !schema.required?.includes(name)) property.nullable = true;
    }
    schema.required = (schema.required ?? []).filter((name) => !relations.has(name));
    if (!schema.required.length) delete schema.required;
  }
  for (const name of related) {
    const { required: _required, ...partial } = schemas[name] as SchemaObject;
    schemas[name + LOADED] = { ...partial, description: `${name} with the fields the endpoint loads` };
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
