import {Injectable} from '@angular/core';

import {ApiService} from '@/app/core/services/api.service';
import {PaginatedResponse} from '@/app/shared/models/paginated-response.model';
import {AssetTradingSchedule} from '../models/asset-trading-schedule.model';
import {AssetTradingSchedulePayload} from '../payload/asset-trading-schedule.payload';

@Injectable({providedIn: 'root'})
export class AssetTradingScheduleService {

  private readonly baseUrl = '/assets/asset-trading-schedules/';

  constructor(private api: ApiService) {
  }

  list(params?: any) {
    return this.api.get<PaginatedResponse<AssetTradingSchedule>>(this.baseUrl, {params});
  }

  get(id: number) {
    return this.api.get<AssetTradingSchedule>(`${this.baseUrl}${id}/`);
  }

  create(payload: AssetTradingSchedulePayload) {
    return this.api.post<AssetTradingSchedule>(this.baseUrl, payload);
  }

  update(id: number, payload: AssetTradingSchedulePayload) {
    return this.api.put<AssetTradingSchedule>(`${this.baseUrl}${id}/`, payload);
  }

  delete(id: number) {
    return this.api.delete(`${this.baseUrl}${id}/`);
  }
}
