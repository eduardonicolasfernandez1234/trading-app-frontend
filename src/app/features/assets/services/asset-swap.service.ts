import {Injectable} from '@angular/core';

import {ApiService} from '@/app/core/services/api.service';
import {PaginatedResponse} from '@/app/shared/models/paginated-response.model';
import {AssetSwap} from '../models/asset-swap.model';
import {AssetSwapPayload} from '../payload/asset-swap.payload';

@Injectable({providedIn: 'root'})
export class AssetSwapService {

  private readonly baseUrl = '/assets/asset-swaps/';

  constructor(private api: ApiService) {
  }

  list(params?: any) {
    return this.api.get<PaginatedResponse<AssetSwap>>(this.baseUrl, {
      params,
    });
  }

  get(id: number) {
    return this.api.get<AssetSwap>(`${this.baseUrl}${id}/`);
  }

  create(payload: AssetSwapPayload) {
    return this.api.post<AssetSwap>(this.baseUrl, payload);
  }

  update(id: number, payload: AssetSwapPayload) {
    return this.api.put<AssetSwap>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.api.delete(`${this.baseUrl}${id}/`);
  }

  quickSearch(params?: any) {
    return this.api.get<AssetSwap[]>(`${this.baseUrl}quick-search/`, {
      params,
    });
  }
}
