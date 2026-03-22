import {Injectable} from '@angular/core';
import {ApiService} from '@/app/core/services/api.service';
import {PaginatedResponse} from '@/app/shared/models/paginated-response.model';
import {RawMessage} from '../models/raw-message.model';

@Injectable({providedIn: 'root'})
export class RawMessageService {
  private readonly baseUrl = '/signals/raw-messages/';

  constructor(private api: ApiService) {}

  list(params?: any) {
    return this.api.get<PaginatedResponse<RawMessage>>(this.baseUrl, {params});
  }
}
