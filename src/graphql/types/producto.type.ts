import { ObjectType, Field, ID, Float } from '@nestjs/graphql';

@ObjectType()
export class ProductoType {
  @Field(() => ID)
  id: string;

  @Field()
  nombre: string;

  @Field({ nullable: true })
  descripcion?: string;

  @Field(() => Float)
  precio: number;

  @Field()
  categoria: string;

  @Field()
  disponible: boolean;

  @Field()
  precioFormateado: string;

  @Field()
  rangoPrecio: string;
}
