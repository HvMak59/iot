import { Test, TestingModule } from '@nestjs/testing';
import { AssetTypeCurrentPerformanceSourceController } from './asset-type-current-performance-source.controller';
import { AssetTypeCurrentPerformanceSourceService } from './asset-type-current-performance-source.service';

describe('AssetTypeCurrentPerformanceSourceController', () => {
  let controller: AssetTypeCurrentPerformanceSourceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssetTypeCurrentPerformanceSourceController],
      providers: [AssetTypeCurrentPerformanceSourceService],
    }).compile();

    controller = module.get<AssetTypeCurrentPerformanceSourceController>(
      AssetTypeCurrentPerformanceSourceController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
