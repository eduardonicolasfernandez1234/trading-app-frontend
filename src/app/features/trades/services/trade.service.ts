import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { Trade } from '../models/trade.model';

@Injectable({ providedIn: 'root' })
export class TradeService {
  private readonly baseUrl = '/trades/trades/';
  constructor(private api: ApiService) {}

  list(params?: any) { return this.api.get<PaginatedResponse<Trade>>(this.baseUrl, { params }); }
  get(id: number) { return this.api.get<Trade>(`${this.baseUrl}${id}/`); }
  create(payload: any) { return this.api.post<Trade>(this.baseUrl, payload); }
  update(id: number, payload: any) { return this.api.patch<Trade>(`${this.baseUrl}${id}/`, payload); }
  delete(id: number) { return this.api.delete<void>(`${this.baseUrl}${id}/`); }
}
