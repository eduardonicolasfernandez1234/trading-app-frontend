import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { TradeCloseResult } from '../models/trade-close-result.model';

@Injectable({ providedIn: 'root' })
export class TradeCloseResultService {
  private readonly baseUrl = '/trades/trade-close-results/';
  constructor(private api: ApiService) {}

  create(payload: any) { return this.api.post<TradeCloseResult>(this.baseUrl, payload); }
  update(id: number, payload: any) { return this.api.patch<TradeCloseResult>(`${this.baseUrl}${id}/`, payload); }
  delete(id: number) { return this.api.delete<void>(`${this.baseUrl}${id}/`); }
}
