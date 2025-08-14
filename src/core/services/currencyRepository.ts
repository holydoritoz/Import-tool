import { LocalForageRepository } from './repository';
import { Currency } from '../models/types';

export class CurrencyRepository extends LocalForageRepository<Currency> {
  protected getKey(item: Currency): string {
    return item.code;
  }

  async getBaseCurrency(): Promise<Currency | null> {
    const items = await this.list();
    return items.find(item => item.rateToBase === 1) || null;
  }

  async getRateTable(): Promise<Record<string, number>> {
    const currencies = await this.list();
    const rateTable: Record<string, number> = {};
    currencies.forEach(currency => {
      rateTable[currency.code] = currency.rateToBase;
    });
    return rateTable;
  }
}
