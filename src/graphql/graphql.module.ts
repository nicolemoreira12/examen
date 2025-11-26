import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

// Services
import { UsuarioHttpService } from './services/usuario-http.service';
import { ProductoHttpService } from './services/producto-http.service';
import { CompraHttpService } from './services/compra-http.service';

// Resolvers
import { UsuarioResolver } from './resolvers/usuario.resolver';
import { ProductoResolver } from './resolvers/producto.resolver';
import { CompraResolver } from './resolvers/compra.resolver';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
  ],
  providers: [
    // HTTP Services - consumen REST API
    UsuarioHttpService,
    ProductoHttpService,
    CompraHttpService,
    // Resolvers - transforman y exponen datos via GraphQL
    UsuarioResolver,
    ProductoResolver,
    CompraResolver,
  ],
  exports: [UsuarioHttpService, ProductoHttpService, CompraHttpService],
})
export class GraphqlModule {}
