import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { AnalyticsSnapshot } from '../models/analytics-snapshot.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsSnapshotService {
  private readonly baseUrl = '/analytics/analytics-snapshots/';
  constructor(private api: ApiService) {}

  list(params?: any) { return this.api.get<PaginatedResponse<AnalyticsSnapshot>>(this.baseUrl, { params }); }
  get(id: number) { return this.api.get<AnalyticsSnapshot>(`${this.baseUrl}${id}/`); }
}
