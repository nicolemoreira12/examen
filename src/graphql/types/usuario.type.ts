import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class UsuarioType {
  @Field(() => ID)
  id: string;

  @Field()
  nombre: string;

  @Field()
  apellido: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  telefono?: string;

  @Field({ nullable: true })
  direccion?: string;

  @Field()
  fecha_registro: Date;

  @Field()
  emailDomain: string;

  @Field()
  nombreCompleto: string;
}
