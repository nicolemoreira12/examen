import { Module } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';
import { WebhookService } from './webhook.service';
import { WebhookController } from './webhook.controller';

@Module({
  providers: [NotificationsGateway, WebhookService],
  controllers: [WebhookController],
  exports: [WebhookService, NotificationsGateway],
})
export class WebsocketModule {}
