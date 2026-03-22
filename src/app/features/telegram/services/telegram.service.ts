import {Injectable} from '@angular/core';
import {ApiService} from '@/app/core/services/api.service';
import {PaginatedResponse} from '@/app/shared/models/paginated-response.model';
import {TelegramAccount} from '../models/telegram-account.model';
import {TelegramStatus} from '../models/telegram-status.model';
import {TelegramAccountPayload} from '../payload/telegram-account.payload';

@Injectable({providedIn: 'root'})
export class TelegramService {
  private readonly baseUrl = '/telegram/accounts/';

  constructor(private api: ApiService) {}

  list(params?: any) {
    return this.api.get<PaginatedResponse<TelegramAccount>>(this.baseUrl, {params});
  }

  get(id: number) {
    return this.api.get<TelegramAccount>(`${this.baseUrl}${id}/`);
  }

  create(payload: TelegramAccountPayload) {
    return this.api.post<TelegramAccount>(this.baseUrl, payload);
  }

  update(id: number, payload: Partial<TelegramAccountPayload>) {
    return this.api.patch<TelegramAccount>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.api.delete<void>(`${this.baseUrl}${id}/`);
  }

  // ================= Auth flow
  requestCode(id: number) {
    return this.api.post<{status: string; detail?: string; code?: string; wait_seconds?: number; next_step?: string}>(
      `${this.baseUrl}${id}/request-code/`,
      {}
    );
  }

  verifyCode(id: number, code: string) {
    return this.api.post<{status: string; code?: string; next_step?: string}>(
      `${this.baseUrl}${id}/verify-code/`,
      {code}
    );
  }

  verify2fa(id: number, password: string) {
    return this.api.post<{status: string; next_step?: string}>(
      `${this.baseUrl}${id}/verify-2fa/`,
      {password}
    );
  }

  // ================= Listener control
  connect(id: number) {
    return this.api.post<{status: string; pid?: number; code?: string}>(
      `${this.baseUrl}${id}/connect/`,
      {}
    );
  }

  disconnect(id: number) {
    return this.api.post<{status: string}>(
      `${this.baseUrl}${id}/disconnect/`,
      {}
    );
  }

  status(id: number) {
    return this.api.get<TelegramStatus>(`${this.baseUrl}${id}/status/`);
  }
}
