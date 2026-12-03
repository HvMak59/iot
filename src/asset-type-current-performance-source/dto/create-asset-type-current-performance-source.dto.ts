import { PartialType } from '@nestjs/mapped-types';
import { AssetTypeCurrentPerformanceSource } from '../entities/asset-type-current-performance-source.entity';

export class CreateAssetTypeCurrentPerformanceSourceDto extends PartialType(
  AssetTypeCurrentPerformanceSource,
) {}
