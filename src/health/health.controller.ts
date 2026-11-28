import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { Public } from '../common/auth/public.decorator';
import { HealthResultDto } from './dto/health-result.dto';
import { Readiness } from './readiness';

@Controller('health')
@ApiTags('Health')
@Public()
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
    private readonly readiness: Readiness,
  ) {}

  /** Legacy route kept for existing monitors. */
  @Get()
  legacy(): { status: string } {
    return { status: 'ok' };
  }

  @Get('live')
  @ApiOkResponse({ type: HealthResultDto })
  live() {
    return this.health.check([]);
  }

  @Get('ready')
  @ApiOkResponse({ type: HealthResultDto })
  @ApiServiceUnavailableResponse({ type: HealthResultDto })
  @HealthCheck()
  ready() {
    if (this.readiness.isShuttingDown) throw new ServiceUnavailableException('Shutting down');
    return this.health.check([() => this.db.pingCheck('database', { timeout: 2_000 })]);
  }
}
