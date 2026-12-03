import { Module } from '@nestjs/common';
import { AssetTypeCurrentPerformanceSourceService } from './asset-type-current-performance-source.service';
import { AssetTypeCurrentPerformanceSourceController } from './asset-type-current-performance-source.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetTypeCurrentPerformanceSource } from './entities/asset-type-current-performance-source.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AssetTypeCurrentPerformanceSource])],
  controllers: [AssetTypeCurrentPerformanceSourceController],
  providers: [AssetTypeCurrentPerformanceSourceService],
  exports: [AssetTypeCurrentPerformanceSourceService],
})
export class AssetTypeCurrentPerformanceSourceModule {}
