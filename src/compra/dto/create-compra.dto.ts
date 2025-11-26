import { IsUUID, IsInt, Min } from 'class-validator';

export class CreateCompraDto {
  @IsUUID('4', { message: 'El usuarioId debe ser un UUID válido' })
  usuarioId: string;

  @IsUUID('4', { message: 'El productoId debe ser un UUID válido' })
  productoId: string;

  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad debe ser al menos 1' })
  cantidad: number;
}


