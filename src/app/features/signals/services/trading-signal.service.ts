import {Injectable} from '@angular/core';
import {ApiService} from '@/app/core/services/api.service';

import {TradingSignal} from '../models/trading-signal.model';
import {TradingSignalPayload} from '../payload/trading-signal.payload';
import {PaginatedResponse} from '@/app/shared/models/paginated-response.model';

@Injectable({providedIn: 'root'})
export class TradingSignalService {
  private readonly baseUrl = '/signals/trading-signals/';

  constructor(private api: ApiService) {
  }

  list(params?: Record<string, any>) {
    return this.api.get<PaginatedResponse<TradingSignal>>(this.baseUrl, {
      params,
    });
  }

  get(id: number) {
    return this.api.get<TradingSignal>(`${this.baseUrl}${id}/`);
  }

  create(payload: TradingSignalPayload) {
    return this.api.post<TradingSignal>(this.baseUrl, payload);
  }

  update(id: number, payload: TradingSignalPayload) {
    return this.api.put<TradingSignal>(`${this.baseUrl}${id}/`, payload);
  }

  partialUpdate(id: number, payload: Partial<TradingSignalPayload>) {
    return this.api.patch<TradingSignal>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.api.delete<void>(`${this.baseUrl}${id}/`);
  }
}
