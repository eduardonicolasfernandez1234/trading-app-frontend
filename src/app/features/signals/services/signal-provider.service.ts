import {Injectable} from '@angular/core';
import {ApiService} from '@/app/core/services/api.service';

import {SignalProvider} from '../models/signal-provider.model';
import {SignalProviderPayload} from '../payload/signal-provider.payload';
import {PaginatedResponse} from '@/app/shared/models/paginated-response.model';

@Injectable({providedIn: 'root'})
export class SignalProviderService {
  private readonly baseUrl = '/signals/signal-providers/';

  constructor(private api: ApiService) {
  }

  list(params?: Record<string, any>) {
    return this.api.get<PaginatedResponse<SignalProvider>>(this.baseUrl, {
      params,
    });
  }

  get(id: number) {
    return this.api.get<SignalProvider>(`${this.baseUrl}${id}/`);
  }

  create(payload: SignalProviderPayload) {
    return this.api.post<SignalProvider>(this.baseUrl, payload);
  }

  update(id: number, payload: SignalProviderPayload) {
    return this.api.put<SignalProvider>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.api.delete<void>(`${this.baseUrl}${id}/`);
  }
}
