import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  checkHealth(): { status: string } {
    // throw new HttpException(
    //   'Internal Server Error',
    //   HttpStatus.INTERNAL_SERVER_ERROR,
    // );
    return { status: 'ok' };
  }
}
