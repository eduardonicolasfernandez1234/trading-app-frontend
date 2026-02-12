import {Injectable} from '@angular/core';
import {ApiService} from '@/app/core/services/api.service';

import {SignalTakeProfit} from '../models/signal-take-profit.model';
import {SignalTakeProfitPayload} from '../payload/signal-take-profit.payload';

@Injectable({providedIn: 'root'})
export class SignalTakeProfitService {
  private readonly baseUrl = '/signals/signal-take-profits/';

  constructor(private api: ApiService) {
  }

  create(payload: SignalTakeProfitPayload) {
    return this.api.post<SignalTakeProfit>(this.baseUrl, payload);
  }

  update(id: number, payload: SignalTakeProfitPayload) {
    return this.api.put<SignalTakeProfit>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.api.delete<void>(`${this.baseUrl}${id}/`);
  }
}
