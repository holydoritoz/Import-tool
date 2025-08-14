import { LocalForageRepository } from './repository';
import { ExpenseConcept } from '../models/types';

export class ConceptRepository extends LocalForageRepository<ExpenseConcept> {
  protected getKey(item: ExpenseConcept): string {
    return item.id;
  }

  async findByType(type: ExpenseConcept['type']): Promise<ExpenseConcept[]> {
    const items = await this.list();
    return items.filter(item => item.type === type);
  }

  async getDefaultConcepts(): Promise<ExpenseConcept[]> {
    const items = await this.list();
    return items.filter(item => item.defaultRate !== undefined);
  }
}
