import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { UserTradingPreferences } from '../models/user-trading-preferences.model';

@Injectable({ providedIn: 'root' })
export class UserTradingPreferencesService {
  private readonly baseUrl = '/accounts/user-trading-preferences/';

  constructor(private api: ApiService) {}

  list(params?: Record<string, any>) {
    return this.api.get<PaginatedResponse<UserTradingPreferences>>(this.baseUrl, { params });
  }

  create(payload: any) {
    return this.api.post<UserTradingPreferences>(this.baseUrl, payload);
  }

  update(id: number, payload: any) {
    return this.api.patch<UserTradingPreferences>(`${this.baseUrl}${id}/`, payload);
  }
}
