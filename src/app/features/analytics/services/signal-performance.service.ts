import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { SignalPerformance } from '../models/signal-performance.model';

@Injectable({ providedIn: 'root' })
export class SignalPerformanceService {
  private readonly baseUrl = '/analytics/signal-performances/';
  constructor(private api: ApiService) {}

  list(params?: any) { return this.api.get<PaginatedResponse<SignalPerformance>>(this.baseUrl, { params }); }
  get(id: number) { return this.api.get<SignalPerformance>(`${this.baseUrl}${id}/`); }
}
