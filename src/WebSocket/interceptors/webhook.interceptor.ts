import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { WebhookService } from '../webhook.service';
import { OperationType, EntityType } from '../enums/notification.enums';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class WebhookInterceptor implements NestInterceptor {
  private readonly logger = new Logger(WebhookInterceptor.name);

  constructor(private readonly webhookService: WebhookService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.url;

    // Solo interceptar POST y PUT
    if (method !== 'POST' && method !== 'PUT') {
      return next.handle();
    }

    // Excluir el propio endpoint webhook para evitar loops infinitos
    if (url.includes('/webhook/notificaciones')) {
      return next.handle();
    }

    return next.handle().pipe(
      tap((data) => {
        // Solo procesar si la respuesta tiene datos válidos
        if (data && typeof data === 'object') {
          this.sendWebhookNotification(method, url, data);
        }
      }),
    );
  }

  private async sendWebhookNotification(
    method: string,
    url: string,
    responseData: any,
  ) {
    try {
      // Determinar el tipo de operación
      const operation =
        method === 'POST' ? OperationType.CREATE : OperationType.UPDATE;

      // Determinar el tipo de entidad desde la URL
      const entityType = this.extractEntityType(url);

      if (!entityType) {
        this.logger.debug(`No entity type detected for URL: ${url}`);
        return;
      }

      // Extraer el ID de la respuesta
      const id = responseData.id || responseData.compra?.id || uuidv4();

      // Enviar notificación al webhook
      await this.webhookService.processNotification({
        id,
        operation,
        entityType,
        data: responseData,
        metadata: {
          url,
          method,
          timestamp: new Date(),
        },
      });

      this.logger.log(
        `🚀 Webhook notification sent: ${operation} on ${entityType}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send webhook notification: ${error.message}`,
      );
    }
  }

  private extractEntityType(url: string): EntityType | null {
    if (url.includes('/usuario')) return EntityType.USUARIO;
    if (url.includes('/producto')) return EntityType.PRODUCTO;
    if (url.includes('/compra')) return EntityType.COMPRA;
    return null;
  }
}
