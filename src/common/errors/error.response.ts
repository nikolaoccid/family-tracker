import type { ErrorBody } from './error-body';

/** The one error body every failing request gets (see GlobalExceptionFilter). Documents ErrorBody in the API document. */
export class ErrorResponse implements ErrorBody {
  /** Stable identifier clients can branch on, e.g. `VALIDATION_FAILED`. */
  code: string;
  message: string;
  /** Field-level problems for validation failures. */
  details?: string[];
  /** Echoes the X-Request-Id header; quote it when reporting a problem. */
  requestId: string;
  statusCode: number;
  error: string;
}
