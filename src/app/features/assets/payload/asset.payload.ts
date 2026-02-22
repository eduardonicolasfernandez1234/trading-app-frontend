export interface AssetPayload {
  symbol: string;
  name: string;
  pip_value: string;
  price_decimals: number;
  is_tradable: boolean;
  asset_type_id: number;
}
