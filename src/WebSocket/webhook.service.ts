import { Injectable, Logger } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';
import { WebhookNotificationDto } from './dto/webhook-notification.dto';
import { NotificationPayload } from './interfaces/notification-payload.interface';
import { OperationType, EntityType } from './enums/notification.enums';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(private readonly notificationsGateway: NotificationsGateway) {}

  async processNotification(
    webhookDto: WebhookNotificationDto,
  ): Promise<NotificationPayload> {
    this.logger.log(
      `⚙️  Processing webhook: ${webhookDto.operation} on ${webhookDto.entityType}`,
    );
    this.logger.log(`📥 Received data:`, JSON.stringify(webhookDto.data, null, 2));

    // Aplicar lógica adicional según el tipo de operación o entidad
    const enrichedData = this.enrichNotificationData(webhookDto);

    // Crear el payload final
    const payload: NotificationPayload = {
      id: webhookDto.id,
      operation: webhookDto.operation,
      entityType: webhookDto.entityType,
      timestamp: new Date(),
      data: enrichedData,
      message: this.generateMessage(webhookDto),
    };

    // Emitir notificación a través del WebSocket
    this.notificationsGateway.emitNotification(payload);

    this.logger.log(
      `Notification emitted successfully to ${this.notificationsGateway.getConnectedClientsCount()} clients`,
    );

    return payload;
  }

  // Lógica adicional para enriquecer datos según el tipo de entidad
  private enrichNotificationData(webhookDto: WebhookNotificationDto): any {
    const enrichedData = { ...webhookDto.data };

    // Aplicar lógica específica por tipo de entidad
    switch (webhookDto.entityType) {
      case EntityType.COMPRA:
        // Para compras, agregar información adicional
        enrichedData.processed = true;
        enrichedData.notificationTime = new Date();
        if (webhookDto.data.total) {
          enrichedData.formattedTotal = `$${parseFloat(webhookDto.data.total).toFixed(2)}`;
        }
        break;

      case EntityType.USUARIO:
        // Para usuarios, ocultar información sensible si es necesario
        if (enrichedData.email) {
          enrichedData.emailDomain = enrichedData.email.split('@')[1];
        }
        break;

      case EntityType.PRODUCTO:
        // Para productos, agregar categorización
        if (enrichedData.precio) {
          enrichedData.priceRange = this.getPriceRange(enrichedData.precio);
        }
        break;
    }

    return enrichedData;
  }

  // Generar mensaje descriptivo
  private generateMessage(webhookDto: WebhookNotificationDto): string {
    const entity = webhookDto.entityType.toLowerCase();
    const operation = webhookDto.operation.toLowerCase();

    const messages = {
      CREATE: `Nuevo ${entity} creado exitosamente`,
      UPDATE: `${entity.charAt(0).toUpperCase() + entity.slice(1)} actualizado exitosamente`,
      DELETE: `${entity.charAt(0).toUpperCase() + entity.slice(1)} eliminado exitosamente`,
    };

    return messages[webhookDto.operation] || `Operación ${operation} realizada`;
  }

  // Clasificar productos por rango de precio
  private getPriceRange(price: number): string {
    if (price < 50) return 'económico';
    if (price < 200) return 'medio';
    if (price < 1000) return 'premium';
    return 'luxury';
  }

  // Obtener estadísticas de conexiones
  getConnectionStats() {
    return {
      connectedClients: this.notificationsGateway.getConnectedClientsCount(),
      timestamp: new Date(),
    };
  }
}
