import { FindOptionsWhere } from 'typeorm';
import { AssetTypeCurrentPerformanceSource } from '../entities/asset-type-current-performance-source.entity';

/* export class FindAssetTypeCurrentPerformanceSourceDto extends PartialType(
  AssetTypeCurrentPerformanceSource,
) {} */
export interface FindAssetTypeCurrentPerformanceSourceDto
  extends FindOptionsWhere<AssetTypeCurrentPerformanceSource> {}
