import { IsString, IsNumber, IsNotEmpty, MinLength, IsPositive } from 'class-validator';

export class CreateProductoDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es requerido' })
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres' })
  nombre: string;

  @IsString()
  @IsNotEmpty({ message: 'La descripción es requerida' })
  descripcion: string;

  @IsNumber()
  @IsPositive({ message: 'El precio debe ser positivo' })
  precio: number;

  @IsString()
  @IsNotEmpty({ message: 'La categoría es requerida' })
  categoria: string;
}

