import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { UserProfile } from '../models/user-profile.model';

export interface UserProfilePayload {
  user_id?: number;
  display_name?: string | null;
  country?: string | null;
  timezone?: string;
  experience_years?: number;
  notes?: string | null;
}

@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly baseUrl = '/accounts/user-profiles/';

  constructor(private api: ApiService) {}

  list(params?: Record<string, any>) {
    return this.api.get<PaginatedResponse<UserProfile>>(this.baseUrl, { params });
  }

  create(payload: UserProfilePayload) {
    return this.api.post<UserProfile>(this.baseUrl, payload);
  }

  update(id: number, payload: UserProfilePayload) {
    return this.api.patch<UserProfile>(`${this.baseUrl}${id}/`, payload);
  }
}
