import { IsEnum, IsNotEmpty, IsObject, IsOptional, IsUUID } from 'class-validator';
import { OperationType, EntityType } from '../enums/notification.enums';

export class WebhookNotificationDto {
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @IsEnum(OperationType)
  @IsNotEmpty()
  operation: OperationType;

  @IsEnum(EntityType)
  @IsNotEmpty()
  entityType: EntityType;

  @IsObject()
  @IsNotEmpty()
  data: any;

  @IsOptional()
  metadata?: Record<string, any>;
}
