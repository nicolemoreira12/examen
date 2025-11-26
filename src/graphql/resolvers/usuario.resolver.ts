import { Resolver, Query, Args } from '@nestjs/graphql';
import { UsuarioType } from '../types/usuario.type';
import { UsuarioHttpService } from '../services/usuario-http.service';
import { CompraHttpService } from '../services/compra-http.service';

@Resolver(() => UsuarioType)
export class UsuarioResolver {
  constructor(
    private readonly usuarioService: UsuarioHttpService,
    private readonly compraService: CompraHttpService,
  ) {}

  @Query(() => [UsuarioType], { name: 'usuarios' })
  async findAll(): Promise<UsuarioType[]> {
    const usuarios = await this.usuarioService.findAll();
    return usuarios.map((u) => ({
      ...u,
      emailDomain: u.email.split('@')[1],
      nombreCompleto: `${u.nombre} ${u.apellido}`,
    }));
  }

  @Query(() => UsuarioType, { name: 'usuario' })
  async findOne(@Args('id') id: string): Promise<UsuarioType> {
    const usuario = await this.usuarioService.findOne(id);
    return {
      ...usuario,
      emailDomain: usuario.email.split('@')[1],
      nombreCompleto: `${usuario.nombre} ${usuario.apellido}`,
    };
  }

  @Query(() => [UsuarioType], { name: 'usuariosConCompras' })
  async usuariosConCompras(): Promise<UsuarioType[]> {
    const usuarios = await this.usuarioService.findAll();
    const compras = await this.compraService.findAll();

    const usuariosConCompras = usuarios.filter((usuario) =>
      compras.some((compra) => compra.usuario.id === usuario.id),
    );

    return usuariosConCompras.map((u) => ({
      ...u,
      emailDomain: u.email.split('@')[1],
      nombreCompleto: `${u.nombre} ${u.apellido}`,
    }));
  }

  @Query(() => [UsuarioType], { name: 'usuariosTopCompradores' })
  async usuariosTopCompradores(
    @Args('limit', { defaultValue: 5 }) limit: number,
  ): Promise<UsuarioType[]> {
    const usuarios = await this.usuarioService.findAll();
    const compras = await this.compraService.findAll();

    const usuariosConGasto = usuarios.map((usuario) => {
      const comprasUsuario = compras.filter(
        (c) => c.usuario.id === usuario.id,
      );
      const totalGastado = comprasUsuario.reduce(
        (sum, c) => sum + c.precio_total,
        0,
      );
      return { ...usuario, totalGastado };
    });

    const topUsuarios = usuariosConGasto
      .sort((a, b) => b.totalGastado - a.totalGastado)
      .slice(0, limit);

    return topUsuarios.map((u) => ({
      ...u,
      emailDomain: u.email.split('@')[1],
      nombreCompleto: `${u.nombre} ${u.apellido}`,
    }));
  }
}
