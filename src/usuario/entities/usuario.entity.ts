import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Compra } from '../../compra/entities/compra.entity';


@Entity()
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nombre: string;

  @Column({ unique: true })
  email: string;

  @Column()
  direccion: string;

  @OneToMany(() => Compra, (compra) => compra.usuario)
  compras: Compra[];
}
