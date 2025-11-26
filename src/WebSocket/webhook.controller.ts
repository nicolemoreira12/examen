import { Controller, Post, Body, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { WebhookNotificationDto } from './dto/webhook-notification.dto';

@Controller('webhook')
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('notificaciones')
  @HttpCode(HttpStatus.OK)
  async receiveNotification(@Body() webhookDto: WebhookNotificationDto) {
    const result = await this.webhookService.processNotification(webhookDto);
    
    return {
      success: true,
      message: 'Notificación procesada y enviada vía WebSocket',
      payload: result,
    };
  }

  @Get('stats')
  getStats() {
    return this.webhookService.getConnectionStats();
  }
}
