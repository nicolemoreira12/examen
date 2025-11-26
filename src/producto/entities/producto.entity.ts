
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Compra } from '../../compra/entities/compra.entity';

@Entity()
export class Producto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nombre: string;

  @Column()
  descripcion: string;

  @Column('decimal')
  precio: number;

  @Column()
  categoria: string; 

  @OneToMany(() => Compra, (compra: Compra) => compra.producto)
  compras: Compra[];
}
