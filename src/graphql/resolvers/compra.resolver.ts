import { Resolver, Query, Args, Float } from '@nestjs/graphql';
import { CompraType } from '../types/compra.type';
import { CompraHttpService } from '../services/compra-http.service';

@Resolver(() => CompraType)
export class CompraResolver {
  constructor(private readonly compraService: CompraHttpService) {}

  @Query(() => [CompraType], { name: 'compras' })
  async findAll(): Promise<CompraType[]> {
    const compras = await this.compraService.findAll();
    return compras.map((c) => ({
      ...c,
      fechaFormateada: new Date(c.fecha_compra).toLocaleDateString('es-ES'),
      precioUnitario: c.precio_total / c.cantidad,
    }));
  }

  @Query(() => CompraType, { name: 'compra' })
  async findOne(@Args('id') id: string): Promise<CompraType> {
    const compra = await this.compraService.findOne(id);
    return {
      ...compra,
      fechaFormateada: new Date(compra.fecha_compra).toLocaleDateString(
        'es-ES',
      ),
      precioUnitario: compra.precio_total / compra.cantidad,
    };
  }

  @Query(() => [CompraType], { name: 'comprasPorUsuario' })
  async comprasPorUsuario(
    @Args('usuarioId') usuarioId: string,
  ): Promise<CompraType[]> {
    const compras = await this.compraService.findByUsuario(usuarioId);
    return compras.map((c) => ({
      ...c,
      fechaFormateada: new Date(c.fecha_compra).toLocaleDateString('es-ES'),
      precioUnitario: c.precio_total / c.cantidad,
    }));
  }

  @Query(() => Float, { name: 'totalGastadoPorUsuario' })
  async totalGastadoPorUsuario(
    @Args('usuarioId') usuarioId: string,
  ): Promise<number> {
    const result = await this.compraService.getTotalGastadoPorUsuario(
      usuarioId,
    );
    return result.total;
  }

  @Query(() => [CompraType], { name: 'comprasGrandes' })
  async comprasGrandes(
    @Args('montoMinimo', { defaultValue: 500 }) montoMinimo: number,
  ): Promise<CompraType[]> {
    const compras = await this.compraService.findAll();
    const comprasGrandes = compras.filter(
      (c) => c.precio_total >= montoMinimo,
    );

    return comprasGrandes.map((c) => ({
      ...c,
      fechaFormateada: new Date(c.fecha_compra).toLocaleDateString('es-ES'),
      precioUnitario: c.precio_total / c.cantidad,
    }));
  }

  @Query(() => [CompraType], { name: 'comprasRecientes' })
  async comprasRecientes(
    @Args('dias', { defaultValue: 30 }) dias: number,
  ): Promise<CompraType[]> {
    const compras = await this.compraService.findAll();
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - dias);

    const comprasRecientes = compras.filter(
      (c) => new Date(c.fecha_compra) >= fechaLimite,
    );

    return comprasRecientes.map((c) => ({
      ...c,
      fechaFormateada: new Date(c.fecha_compra).toLocaleDateString('es-ES'),
      precioUnitario: c.precio_total / c.cantidad,
    }));
  }
}
