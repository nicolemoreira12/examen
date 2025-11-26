import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ProductoHttpService {
  private readonly logger = new Logger(ProductoHttpService.name);
  private readonly baseUrl = 'http://localhost:3001/producto';

  constructor(private readonly httpService: HttpService) {}

  async findAll(): Promise<any[]> {
    try {
      this.logger.log('📡 Fetching all productos from REST API');
      const response = await firstValueFrom(
        this.httpService.get(this.baseUrl),
      );
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching productos', error.message);
      throw error;
    }
  }

  async findOne(id: string): Promise<any> {
    try {
      this.logger.log(`📡 Fetching producto ${id} from REST API`);
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/${id}`),
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Error fetching producto ${id}`, error.message);
      throw error;
    }
  }
}
