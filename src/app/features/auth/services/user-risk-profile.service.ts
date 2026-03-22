import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { UserRiskProfile } from '../models/user-risk-profile.model';

@Injectable({ providedIn: 'root' })
export class UserRiskProfileService {
  private readonly baseUrl = '/accounts/user-risk-profiles/';

  constructor(private api: ApiService) {}

  list(params?: Record<string, any>) {
    return this.api.get<PaginatedResponse<UserRiskProfile>>(this.baseUrl, { params });
  }

  create(payload: any) {
    return this.api.post<UserRiskProfile>(this.baseUrl, payload);
  }

  update(id: number, payload: any) {
    return this.api.patch<UserRiskProfile>(`${this.baseUrl}${id}/`, payload);
  }
}
