import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';

import {AssetType} from '../models/asset-type.model';
import {AssetTypePayload} from '../payload/asset-type.payload';

@Injectable({providedIn: 'root'})
export class AssetTypeService {

  private http = inject(HttpClient);
  private readonly baseUrl = '/api/assets/asset-types/';

  list(params?: any) {
    return this.http.get<any>(this.baseUrl, {params});
  }

  get(id: number) {
    return this.http.get<AssetType>(`${this.baseUrl}${id}/`);
  }

  create(payload: AssetTypePayload) {
    return this.http.post<AssetType>(this.baseUrl, payload);
  }

  update(id: number, payload: AssetTypePayload) {
    return this.http.put<AssetType>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.http.delete(`${this.baseUrl}${id}/`);
  }

  quickSearch(params?: any) {
    return this.http.get<AssetType[]>(`${this.baseUrl}quick-search/`, {params});
  }
}
