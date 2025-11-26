import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class CompraHttpService {
  private readonly logger = new Logger(CompraHttpService.name);
  private readonly baseUrl = 'http://localhost:3001/compra';

  constructor(private readonly httpService: HttpService) {}

  async findAll(): Promise<any[]> {
    try {
      this.logger.log('📡 Fetching all compras from REST API');
      const response = await firstValueFrom(
        this.httpService.get(this.baseUrl),
      );
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching compras', error.message);
      throw error;
    }
  }

  async findOne(id: string): Promise<any> {
    try {
      this.logger.log(`📡 Fetching compra ${id} from REST API`);
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/${id}`),
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Error fetching compra ${id}`, error.message);
      throw error;
    }
  }

  async findByUsuario(usuarioId: string): Promise<any[]> {
    try {
      this.logger.log(`📡 Fetching compras for usuario ${usuarioId}`);
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/usuario/${usuarioId}`),
      );
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching compras by usuario', error.message);
      throw error;
    }
  }

  async getTotalGastadoPorUsuario(usuarioId: string): Promise<any> {
    try {
      this.logger.log(`📡 Fetching total gastado for usuario ${usuarioId}`);
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.baseUrl}/usuario/${usuarioId}/total-gastado`,
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching total gastado', error.message);
      throw error;
    }
  }
}
