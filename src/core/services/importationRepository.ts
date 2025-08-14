import { LocalForageRepository } from './repository';
import { Importation } from '../models/types';

export class ImportationRepository extends LocalForageRepository<Importation> {
  protected getKey(item: Importation): string {
    return item.id;
  }

  async findByName(name: string): Promise<Importation | null> {
    const items = await this.list();
    return items.find(item => item.name === name) || null;
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Importation[]> {
    const items = await this.list();
    return items.filter(item => 
      item.createdAt >= startDate && item.createdAt <= endDate
    );
  }
}
