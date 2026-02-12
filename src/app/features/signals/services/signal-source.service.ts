import {Injectable} from '@angular/core';
import {ApiService} from '@/app/core/services/api.service';

import {SignalSource} from '../models/signal-source.model';
import {SignalSourcePayload} from '../payload/signal-source.payload';
import {PaginatedResponse} from '@/app/shared/models/paginated-response.model';

@Injectable({providedIn: 'root'})
export class SignalSourceService {
  private readonly baseUrl = '/signals/signal-sources/';

  constructor(private api: ApiService) {
  }

  list(params?: Record<string, any>) {
    return this.api.get<PaginatedResponse<SignalSource>>(this.baseUrl, {
      params,
    });
  }

  get(id: number) {
    return this.api.get<SignalSource>(`${this.baseUrl}${id}/`);
  }

  create(payload: SignalSourcePayload) {
    return this.api.post<SignalSource>(this.baseUrl, payload);
  }

  update(id: number, payload: SignalSourcePayload) {
    return this.api.put<SignalSource>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.api.delete<void>(`${this.baseUrl}${id}/`);
  }
}
