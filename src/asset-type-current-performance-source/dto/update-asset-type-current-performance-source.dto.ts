import { PartialType } from '@nestjs/mapped-types';
import { CreateAssetTypeCurrentPerformanceSourceDto } from './create-asset-type-current-performance-source.dto';

export class UpdateAssetTypeCurrentPerformanceSourceDto extends PartialType(
  CreateAssetTypeCurrentPerformanceSourceDto,
) {}
