import {Asset} from './asset.model';

export interface AssetSwap {
  id: number;
  swap_long: string;
  swap_short: string;
  triple_swap_day: number;
  triple_swap_day_display: string;
  asset: Asset;

  created_at: string;
  updated_at: string;
}
