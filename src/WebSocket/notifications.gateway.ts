import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { NotificationPayload } from './interfaces/notification-payload.interface';

@WebSocketGateway({
  cors: {
    origin: '*', // En producción, especificar dominios permitidos
  },
})
export class NotificationsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('NotificationsGateway');
  private connectedClients: Map<string, Socket> = new Map();

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: Socket) {
    this.connectedClients.set(client.id, client);
    this.logger.log(`Client connected: ${client.id}`);
    this.logger.log(`Total clients: ${this.connectedClients.size}`);

    // Enviar mensaje de bienvenida
    client.emit('connection', {
      message: 'Conectado al servidor de notificaciones',
      clientId: client.id,
      timestamp: new Date(),
    });
  }

  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    this.logger.log(`Client disconnected: ${client.id}`);
    this.logger.log(`Total clients: ${this.connectedClients.size}`);
  }

  // Método para emitir notificaciones a todos los clientes
  emitNotification(payload: NotificationPayload) {
    this.logger.log(
      `🔔 Emitting notification: ${payload.operation} on ${payload.entityType}`,
    );
    this.logger.log(`📡 Connected clients: ${this.connectedClients.size}`);
    this.logger.log(`📦 Payload:`, JSON.stringify(payload, null, 2));
    this.server.emit('notification', payload);
    this.logger.log('✅ Notification sent to all clients');
  }

  // Método para emitir a un cliente específico
  emitToClient(clientId: string, event: string, data: any) {
    const client = this.connectedClients.get(clientId);
    if (client) {
      client.emit(event, data);
    }
  }

  // Obtener número de clientes conectados
  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }
}
