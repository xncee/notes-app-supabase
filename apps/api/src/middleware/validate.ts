import type { RequestHandler } from 'express';
import { HttpError } from './error.js';
import type { ZodAny, ZodObject } from 'zod';

export interface ValidateSchemas {
    body?: ZodAny | ZodObject;
    query?: ZodAny | ZodObject;
    params?: ZodAny | ZodObject;
}

/**
 * Middleware factory that validates req.body / req.query / req.params
 * against Zod schemas. Replaces each part with its parsed output on success.
 * Throws HttpError(400, 'VALIDATION_ERROR') on failure.
 *
 * @example
 *   router.post('/', validate({ body: CreatePatientSchema }), ctrl.create);
 *   router.get('/', validate({ query: ListQuerySchema }), ctrl.getAll);
 */
export function validate(schemas: ValidateSchemas): RequestHandler {
    return (req, _res, next) => {
        if (schemas.body) {
            const result = schemas.body.safeParse(req.body);
            if (!result.success) {
                return next(
                    new HttpError(
                        400,
                        'VALIDATION_ERROR',
                        'Request body validation failed',
                        result.error.flatten(),
                    ),
                );
            }
            req.body = result.data;
        }

        if (schemas.query) {
            const result = schemas.query.safeParse(req.query);
            if (!result.success) {
                return next(
                    new HttpError(
                        400,
                        'VALIDATION_ERROR',
                        'Query parameter validation failed',
                        result.error.flatten(),
                    ),
                );
            }
            // Workaround: Express 5 does not expose a setter for 'query' and 'params' properties
            setRequestProperty(req, 'query', result.data);
        }

        if (schemas.params) {
            const result = schemas.params.safeParse(req.params);
            if (!result.success) {
                return next(
                    new HttpError(
                        400,
                        'VALIDATION_ERROR',
                        'Route parameter validation failed',
                        result.error.flatten(),
                    ),
                );
            }
            setRequestProperty(req, 'params', result.data);
        }

        return next();
    };
}

function setRequestProperty(
    req: Object,
    propertyKey: PropertyKey,
    value: PropertyDescriptor['value'],
) {
    Object.defineProperty(req, propertyKey, {
        value,
        writable: true,
        configurable: true,
        enumerable: true,
    });
}
