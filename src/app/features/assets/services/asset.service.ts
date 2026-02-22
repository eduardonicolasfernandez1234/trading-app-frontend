import {Injectable} from '@angular/core';

import {Asset} from '../models/asset.model';
import {AssetPayload} from '../payload/asset.payload';
import {PaginatedResponse} from '@/app/shared/models/paginated-response.model';
import {ApiService} from '@/app/core/services/api.service';

@Injectable({providedIn: 'root'})
export class AssetService {

  private readonly baseUrl = '/assets/assets/';

  constructor(private api: ApiService) {
  }

  list(params?: any) {
    return this.api.get<PaginatedResponse<Asset>>(this.baseUrl, {
      params,
    });
  }

  get(id: number) {
    return this.api.get<Asset>(`${this.baseUrl}${id}/`);
  }

  create(payload: AssetPayload) {
    return this.api.post<Asset>(this.baseUrl, payload);
  }

  update(id: number, payload: AssetPayload) {
    return this.api.put<Asset>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.api.delete(`${this.baseUrl}${id}/`);
  }

  quickSearch(params?: any) {
    return this.api.get<Asset[]>(`${this.baseUrl}quick-search/`, {
      params,
    });
  }
}
