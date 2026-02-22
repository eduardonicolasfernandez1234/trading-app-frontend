import {Injectable} from '@angular/core';

import {AssetType} from '../models/asset-type.model';
import {AssetTypePayload} from '../payload/asset-type.payload';
import {PaginatedResponse} from '@/app/shared/models/paginated-response.model';
import {ApiService} from '@/app/core/services/api.service';

@Injectable({providedIn: 'root'})
export class AssetTypeService {
  private readonly baseUrl = '/assets/asset-types/';

  constructor(private api: ApiService) {
  }

  list(params?: any) {
    return this.api.get<PaginatedResponse<AssetType>>(this.baseUrl, {
      params,
    });
  }

  get(id: number) {
    return this.api.get<AssetType>(`${this.baseUrl}${id}/`);
  }

  create(payload: AssetTypePayload) {
    return this.api.post<AssetType>(this.baseUrl, payload);
  }

  update(id: number, payload: AssetTypePayload) {
    return this.api.put<AssetType>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.api.delete(`${this.baseUrl}${id}/`);
  }

  quickSearch(params?: any) {
    return this.api.get<AssetType[]>(`${this.baseUrl}quick-search/`, {params});
  }
}
