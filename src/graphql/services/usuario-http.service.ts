import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class UsuarioHttpService {
  private readonly logger = new Logger(UsuarioHttpService.name);
  private readonly baseUrl = 'http://localhost:3001/usuario';

  constructor(private readonly httpService: HttpService) {}

  async findAll(): Promise<any[]> {
    try {
      this.logger.log('📡 Fetching all usuarios from REST API');
      const response = await firstValueFrom(
        this.httpService.get(this.baseUrl),
      );
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching usuarios', error.message);
      throw error;
    }
  }

  async findOne(id: string): Promise<any> {
    try {
      this.logger.log(`📡 Fetching usuario ${id} from REST API`);
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/${id}`),
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Error fetching usuario ${id}`, error.message);
      throw error;
    }
  }
}
