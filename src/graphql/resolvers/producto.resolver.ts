import { Resolver, Query, Args } from '@nestjs/graphql';
import { ProductoType } from '../types/producto.type';
import { ProductoHttpService } from '../services/producto-http.service';

@Resolver(() => ProductoType)
export class ProductoResolver {
  constructor(private readonly productoService: ProductoHttpService) {}

  @Query(() => [ProductoType], { name: 'productos' })
  async findAll(): Promise<ProductoType[]> {
    const productos = await this.productoService.findAll();
    return productos.map((p) => ({
      ...p,
      precioFormateado: `$${p.precio.toFixed(2)}`,
      rangoPrecio:
        p.precio < 50 ? 'Económico' : p.precio < 200 ? 'Medio' : 'Caro',
    }));
  }

  @Query(() => ProductoType, { name: 'producto' })
  async findOne(@Args('id') id: string): Promise<ProductoType> {
    const producto = await this.productoService.findOne(id);
    return {
      ...producto,
      precioFormateado: `$${producto.precio.toFixed(2)}`,
      rangoPrecio:
        producto.precio < 50
          ? 'Económico'
          : producto.precio < 200
            ? 'Medio'
            : 'Caro',
    };
  }

  @Query(() => [ProductoType], { name: 'productosPorCategoria' })
  async productosPorCategoria(
    @Args('categoria') categoria: string,
  ): Promise<ProductoType[]> {
    const productos = await this.productoService.findAll();
    const productosFiltrados = productos.filter(
      (p) => p.categoria.toLowerCase() === categoria.toLowerCase(),
    );

    return productosFiltrados.map((p) => ({
      ...p,
      precioFormateado: `$${p.precio.toFixed(2)}`,
      rangoPrecio:
        p.precio < 50 ? 'Económico' : p.precio < 200 ? 'Medio' : 'Caro',
    }));
  }

  @Query(() => [ProductoType], { name: 'productosCaros' })
  async productosCaros(
    @Args('precioMinimo', { defaultValue: 200 }) precioMinimo: number,
  ): Promise<ProductoType[]> {
    const productos = await this.productoService.findAll();
    const productosCaros = productos.filter((p) => p.precio >= precioMinimo);

    return productosCaros.map((p) => ({
      ...p,
      precioFormateado: `$${p.precio.toFixed(2)}`,
      rangoPrecio:
        p.precio < 50 ? 'Económico' : p.precio < 200 ? 'Medio' : 'Caro',
    }));
  }

  @Query(() => [ProductoType], { name: 'productosEconomicos' })
  async productosEconomicos(
    @Args('precioMaximo', { defaultValue: 50 }) precioMaximo: number,
  ): Promise<ProductoType[]> {
    const productos = await this.productoService.findAll();
    const productosEconomicos = productos.filter(
      (p) => p.precio <= precioMaximo,
    );

    return productosEconomicos.map((p) => ({
      ...p,
      precioFormateado: `$${p.precio.toFixed(2)}`,
      rangoPrecio:
        p.precio < 50 ? 'Económico' : p.precio < 200 ? 'Medio' : 'Caro',
    }));
  }
}
