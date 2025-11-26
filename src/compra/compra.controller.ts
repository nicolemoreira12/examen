import { Controller, Get, Post, Body, Put, Param, Delete, HttpCode, HttpStatus } from '@nestjs/common';
import { CompraService } from './compra.service';
import { CreateCompraDto } from './dto/create-compra.dto';
import { UpdateCompraDto } from './dto/update-compra.dto';

@Controller('compra')
export class CompraController {
  constructor(private readonly compraService: CompraService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createCompraDto: CreateCompraDto) {
    return this.compraService.create(createCompraDto);
  }

  @Get()
  findAll() {
    return this.compraService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.compraService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateCompraDto: UpdateCompraDto) {
    return this.compraService.update(id, updateCompraDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.compraService.remove(id);
  }

  // Endpoints especializados

  @Post('realizar')
  @HttpCode(HttpStatus.CREATED)
  realizarCompra(@Body() createCompraDto: CreateCompraDto) {
    return this.compraService.realizarCompra(createCompraDto);
  }

  @Get('usuario/:usuarioId')
  findByUsuario(@Param('usuarioId') usuarioId: string) {
    return this.compraService.findByUsuario(usuarioId);
  }

  @Get('usuario/:usuarioId/total-gastado')
  calcularTotalGastado(@Param('usuarioId') usuarioId: string) {
    return this.compraService.calcularTotalGastadoPorUsuario(usuarioId);
  }
}
