import {Asset} from './asset.model';

export interface AssetTradingSchedule {
  id: number;
  day_of_week: number;
  day_of_week_display: string;
  start_time: string;
  end_time: string;
  asset: Asset;

  created_at: string;
  updated_at: string;
}
