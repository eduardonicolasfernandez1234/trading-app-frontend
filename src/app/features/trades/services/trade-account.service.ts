import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { TradeAccount } from '../models/trade-account.model';

@Injectable({ providedIn: 'root' })
export class TradeAccountService {
  private readonly baseUrl = '/trades/trade-accounts/';
  constructor(private api: ApiService) {}

  list(params?: any) { return this.api.get<PaginatedResponse<TradeAccount>>(this.baseUrl, { params }); }
  get(id: number) { return this.api.get<TradeAccount>(`${this.baseUrl}${id}/`); }
  create(payload: any) { return this.api.post<TradeAccount>(this.baseUrl, payload); }
  update(id: number, payload: any) { return this.api.patch<TradeAccount>(`${this.baseUrl}${id}/`, payload); }
  delete(id: number) { return this.api.delete<void>(`${this.baseUrl}${id}/`); }
}
