import { Entity, PrimaryGeneratedColumn, ManyToOne, Column } from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { Producto } from '../../producto/entities/producto.entity';

@Entity()
export class Compra {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Usuario, (usuario) => usuario.compras)
  usuario: Usuario;

  @ManyToOne(() => Producto, (producto) => producto.compras)
  producto: Producto;

  @Column('int')
  cantidad: number;

  @Column('decimal')
  total: number;

  @Column()
  fecha: Date;
}
