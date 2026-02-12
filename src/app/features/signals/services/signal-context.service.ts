import {Injectable} from '@angular/core';
import {ApiService} from '@/app/core/services/api.service';

import {SignalContext} from '../models/signal-context.model';
import {SignalContextPayload} from '../payload/signal-context.payload';

@Injectable({providedIn: 'root'})
export class SignalContextService {
  private readonly baseUrl = '/signals/signal-contexts/';

  constructor(private api: ApiService) {
  }

  create(payload: SignalContextPayload) {
    return this.api.post<SignalContext>(this.baseUrl, payload);
  }

  update(id: number, payload: SignalContextPayload) {
    return this.api.put<SignalContext>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.api.delete<void>(`${this.baseUrl}${id}/`);
  }
}
