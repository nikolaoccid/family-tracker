/** The terminus health check result. */
export class HealthResultDto {
  status: 'error' | 'ok' | 'shutting_down';
  /** The indicators that are up. */
  info?: Record<string, Record<string, unknown>>;
  /** The indicators that are down. */
  error?: Record<string, Record<string, unknown>>;
  details: Record<string, Record<string, unknown>>;
}
