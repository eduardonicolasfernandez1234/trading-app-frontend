import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { TradeClose } from '../models/trade-close.model';

@Injectable({ providedIn: 'root' })
export class TradeCloseService {
  private readonly baseUrl = '/trades/trade-closes/';
  constructor(private api: ApiService) {}

  list(params?: any) { return this.api.get<PaginatedResponse<TradeClose>>(this.baseUrl, { params }); }
  create(payload: any) { return this.api.post<TradeClose>(this.baseUrl, payload); }
  update(id: number, payload: any) { return this.api.patch<TradeClose>(`${this.baseUrl}${id}/`, payload); }
  delete(id: number) { return this.api.delete<void>(`${this.baseUrl}${id}/`); }
}
