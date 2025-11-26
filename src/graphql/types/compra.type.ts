import { ObjectType, Field, ID, Float, Int } from '@nestjs/graphql';
import { UsuarioType } from './usuario.type';
import { ProductoType } from './producto.type';

@ObjectType()
export class CompraType {
  @Field(() => ID)
  id: string;

  @Field(() => UsuarioType)
  usuario: UsuarioType;

  @Field(() => ProductoType)
  producto: ProductoType;

  @Field(() => Int)
  cantidad: number;

  @Field(() => Float)
  precio_total: number;

  @Field()
  fecha_compra: Date;

  @Field()
  fechaFormateada: string;

  @Field(() => Float)
  precioUnitario: number;
}
