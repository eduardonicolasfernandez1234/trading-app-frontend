import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { TradeCost } from '../models/trade-cost.model';

@Injectable({ providedIn: 'root' })
export class TradeCostService {
  private readonly baseUrl = '/trades/trade-costs/';
  constructor(private api: ApiService) {}

  list(params?: any) { return this.api.get<PaginatedResponse<TradeCost>>(this.baseUrl, { params }); }
  create(payload: any) { return this.api.post<TradeCost>(this.baseUrl, payload); }
  update(id: number, payload: any) { return this.api.patch<TradeCost>(`${this.baseUrl}${id}/`, payload); }
  delete(id: number) { return this.api.delete<void>(`${this.baseUrl}${id}/`); }
}
