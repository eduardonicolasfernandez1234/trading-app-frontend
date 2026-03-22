import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { TradeEntry } from '../models/trade-entry.model';

@Injectable({ providedIn: 'root' })
export class TradeEntryService {
  private readonly baseUrl = '/trades/trade-entries/';
  constructor(private api: ApiService) {}

  list(params?: any) { return this.api.get<PaginatedResponse<TradeEntry>>(this.baseUrl, { params }); }
  create(payload: any) { return this.api.post<TradeEntry>(this.baseUrl, payload); }
  update(id: number, payload: any) { return this.api.patch<TradeEntry>(`${this.baseUrl}${id}/`, payload); }
  delete(id: number) { return this.api.delete<void>(`${this.baseUrl}${id}/`); }
}
