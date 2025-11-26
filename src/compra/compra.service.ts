import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCompraDto } from './dto/create-compra.dto';
import { UpdateCompraDto } from './dto/update-compra.dto';
import { Compra } from './entities/compra.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Producto } from '../producto/entities/producto.entity';

@Injectable()
export class CompraService {
  constructor(
    @InjectRepository(Compra)
    private readonly compraRepository: Repository<Compra>,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  async create(createCompraDto: CreateCompraDto): Promise<Compra> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id: createCompraDto.usuarioId },
    });
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${createCompraDto.usuarioId} no encontrado`);
    }

    const producto = await this.productoRepository.findOne({
      where: { id: createCompraDto.productoId },
    });
    if (!producto) {
      throw new NotFoundException(`Producto con ID ${createCompraDto.productoId} no encontrado`);
    }

    const compra = this.compraRepository.create({
      usuario,
      producto,
      cantidad: createCompraDto.cantidad,
      total: producto.precio * createCompraDto.cantidad,
      fecha: new Date(),
    });

    return await this.compraRepository.save(compra);
  }

  async findAll(): Promise<Compra[]> {
    return await this.compraRepository.find({
      relations: ['usuario', 'producto'],
    });
  }

  async findOne(id: string): Promise<Compra> {
    const compra = await this.compraRepository.findOne({
      where: { id },
      relations: ['usuario', 'producto'],
    });

    if (!compra) {
      throw new NotFoundException(`Compra con ID ${id} no encontrada`);
    }

    return compra;
  }

  async update(id: string, updateCompraDto: UpdateCompraDto): Promise<Compra> {
    const compra = await this.findOne(id);

    if (updateCompraDto.usuarioId) {
      const usuario = await this.usuarioRepository.findOne({
        where: { id: updateCompraDto.usuarioId },
      });
      if (!usuario) {
        throw new NotFoundException(`Usuario con ID ${updateCompraDto.usuarioId} no encontrado`);
      }
      compra.usuario = usuario;
    }

    if (updateCompraDto.productoId) {
      const producto = await this.productoRepository.findOne({
        where: { id: updateCompraDto.productoId },
      });
      if (!producto) {
        throw new NotFoundException(`Producto con ID ${updateCompraDto.productoId} no encontrado`);
      }
      compra.producto = producto;
    }

    if (updateCompraDto.cantidad) {
      compra.cantidad = updateCompraDto.cantidad;
      compra.total = compra.producto.precio * compra.cantidad;
    }

    return await this.compraRepository.save(compra);
  }

  async remove(id: string): Promise<void> {
    const compra = await this.findOne(id);
    await this.compraRepository.remove(compra);
  }

  // Endpoint especializado: Realizar compra con cálculo automático de total
  async realizarCompra(createCompraDto: CreateCompraDto): Promise<{
    compra: Compra;
    mensaje: string;
    resumen: {
      productoNombre: string;
      cantidad: number;
      precioUnitario: number;
      totalPagado: number;
    };
  }> {
    const compra = await this.create(createCompraDto);

    return {
      compra,
      mensaje: 'Compra realizada exitosamente',
      resumen: {
        productoNombre: compra.producto.nombre,
        cantidad: compra.cantidad,
        precioUnitario: compra.producto.precio,
        totalPagado: compra.total,
      },
    };
  }

  // Endpoint especializado: Obtener compras por usuario
  async findByUsuario(usuarioId: string): Promise<Compra[]> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id: usuarioId },
    });
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${usuarioId} no encontrado`);
    }

    return await this.compraRepository.find({
      where: { usuario: { id: usuarioId } },
      relations: ['producto'],
      order: { fecha: 'DESC' },
    });
  }

  // Endpoint especializado: Calcular total gastado por usuario
  async calcularTotalGastadoPorUsuario(usuarioId: string): Promise<{
    usuarioId: string;
    nombreUsuario: string;
    totalGastado: number;
    numeroCompras: number;
  }> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id: usuarioId },
    });
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${usuarioId} no encontrado`);
    }

    const compras = await this.compraRepository.find({
      where: { usuario: { id: usuarioId } },
    });

    const totalGastado = compras.reduce((sum, compra) => sum + Number(compra.total), 0);

    return {
      usuarioId: usuario.id,
      nombreUsuario: usuario.nombre,
      totalGastado,
      numeroCompras: compras.length,
    };
  }
}
