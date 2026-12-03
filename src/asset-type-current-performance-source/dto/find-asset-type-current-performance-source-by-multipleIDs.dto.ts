import { FindOptionsWhere } from 'typeorm';
import { AssetTypeCurrentPerformanceSource } from '../entities/asset-type-current-performance-source.entity';

/* export class FindAssetTypeCurrentPerformanceSourceDto extends PartialType(
  AssetTypeCurrentPerformanceSource,
) {} */
export interface FindAssetTypeCurrentPerformanceSourceByMultipleIDsDto
  extends FindOptionsWhere<AssetTypeCurrentPerformanceSource> {
  csvAssetIDs?: string;
}
