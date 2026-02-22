import {AssetType} from './asset-type.model';

export interface Asset {
  id: number;
  symbol: string;
  name: string;
  pip_value: string;
  price_decimals: number;
  is_tradable: boolean;
  asset_type: AssetType;

  created_at: string;
  updated_at: string;
}
