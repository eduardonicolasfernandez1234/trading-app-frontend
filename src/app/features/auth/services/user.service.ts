import { Injectable } from '@angular/core';
import { ApiService } from '@/app/core/services/api.service';
import { PaginatedResponse } from '@/app/shared/models/paginated-response.model';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly baseUrl = '/accounts/users/';

  constructor(private api: ApiService) {}

  // ── Admin CRUD ──
  list(params?: any) { return this.api.get<PaginatedResponse<User>>(this.baseUrl, { params }); }
  get(id: number) { return this.api.get<User>(`${this.baseUrl}${id}/`); }
  create(payload: any) { return this.api.post<User>(this.baseUrl, payload); }
  update(id: number, payload: any) { return this.api.patch<User>(`${this.baseUrl}${id}/`, payload); }
  delete(id: number) { return this.api.delete<void>(`${this.baseUrl}${id}/`); }

  // ── Current user ──
  getMe() { return this.api.get<User>(`${this.baseUrl}me/`); }
  updateMe(payload: Partial<Pick<User, 'email' | 'role'>>) { return this.api.patch<User>(`${this.baseUrl}me/`, payload); }
  changePassword(currentPassword: string, newPassword: string, newPassword2: string) {
    return this.api.post<{ detail: string }>(`${this.baseUrl}me/change-password/`, {
      current_password: currentPassword,
      new_password: newPassword,
      new_password2: newPassword2,
    });
  }
}
