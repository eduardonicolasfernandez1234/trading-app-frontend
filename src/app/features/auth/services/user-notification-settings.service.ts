import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { UserNotificationSettings } from '../models/user-notification-settings.model';

@Injectable({ providedIn: 'root' })
export class UserNotificationSettingsService {
  private readonly baseUrl = '/accounts/user-notification-settings/';

  constructor(private api: ApiService) {}

  list(params?: Record<string, any>) {
    return this.api.get<PaginatedResponse<UserNotificationSettings>>(this.baseUrl, { params });
  }

  create(payload: any) {
    return this.api.post<UserNotificationSettings>(this.baseUrl, payload);
  }

  update(id: number, payload: any) {
    return this.api.patch<UserNotificationSettings>(`${this.baseUrl}${id}/`, payload);
  }
}
