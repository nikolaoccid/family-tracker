import type { INestApplication } from '@nestjs/common';
import Ajv, { ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import type { NextFunction, Request, Response } from 'express';
import { readFileSync } from 'fs';
import { join } from 'path';

interface OpenApiDocument {
  paths: Record<string, Record<string, { responses: Record<string, { content?: Record<string, unknown> }> }>>;
}

const DOCUMENT_ID = 'openapi';
/** OpenAPI 3.0 writes a nullable reference as `{ nullable: true, allOf: [...] }`; JSON Schema needs the null spelled out. */
const withExplicitNull = (node: unknown): unknown => {
  if (Array.isArray(node)) return node.map(withExplicitNull);
  if (!node || typeof node !== 'object') return node;
  const entries = Object.fromEntries(Object.entries(node).map(([key, value]) => [key, withExplicitNull(value)]));
  const { nullable, allOf, type } = entries as { nullable?: boolean; allOf?: unknown; type?: unknown };
  return nullable && allOf && !type ? { anyOf: [entries, { type: 'null' }] } : entries;
};

const document = withExplicitNull(
  JSON.parse(readFileSync(join(__dirname, '../../docs/openapi.json'), 'utf8')),
) as OpenApiDocument;

/**
 * Checks every JSON response the application sends during an e2e run against docs/openapi.json,
 * so the types promised to API clients are the shapes that actually leave the server.
 * Violations are collected while the tests run and reported together by `assertClean`.
 */
export function monitorContract(app: INestApplication): { assertClean: () => void } {
  const ajv = new Ajv({ strict: false, allErrors: true });
  addFormats(ajv);
  ajv.addSchema(document, DOCUMENT_ID);
  const violations = new Set<string>();

  const validatorFor = (path: string, method: string, status: number): ValidateFunction | undefined => {
    const responses = document.paths[path]?.[method]?.responses;
    const response = responses?.[status] ?? responses?.default;
    if (!response?.content?.['application/json']) return undefined;
    const pointer = `${DOCUMENT_ID}#/paths/${path.replace(/\//g, '~1')}/${method}/responses/${responses?.[status] ? status : 'default'}/content/application~1json/schema`;
    return response.content?.['application/json'] ? ajv.getSchema(pointer) : undefined;
  };

  const check = (req: Request, res: Response, body: unknown) => {
    const route = req.route?.path as string | undefined;
    if (
      !route ||
      route.includes('*') ||
      route.startsWith('/health') ||
      !String(res.getHeader('content-type')).includes('application/json')
    )
      return;
    const path = (req.baseUrl + route).replace(/:(\w+)/g, '{$1}').replace(/\/$/, '') || '/';
    const method = req.method.toLowerCase();
    const label = `${req.method} ${path} -> ${res.statusCode}`;
    if (!document.paths[path]?.[method]) return void violations.add(`${label}: not in docs/openapi.json`);
    const validate = validatorFor(path, method, res.statusCode);
    if (!document.paths[path][method].responses[res.statusCode] && !document.paths[path][method].responses.default) {
      return void violations.add(`${label}: status not documented`);
    }
    if (!validate) return;
    if (!validate(body)) violations.add(`${label}: ${ajv.errorsText(validate.errors, { dataVar: 'body' })}`);
  };

  app.use((req: Request, res: Response, next: NextFunction) => {
    const send = res.send.bind(res);
    res.send = (body?: unknown) => {
      if (typeof body === 'string') {
        try {
          check(req, res, JSON.parse(body));
        } catch {
          /* not JSON: nothing to compare */
        }
      }
      return send(body);
    };
    next();
  });

  return {
    assertClean: () => {
      if (violations.size) throw new Error(`Responses differ from docs/openapi.json:\n${[...violations].join('\n')}`);
    },
  };
}
