export interface NotificationPayload {
  id: string;
  operation: string;
  entityType: string;
  timestamp: Date;
  data: any;
  message: string;
}
