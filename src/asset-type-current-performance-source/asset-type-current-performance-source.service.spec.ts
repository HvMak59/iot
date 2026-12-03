import { Test, TestingModule } from '@nestjs/testing';
import { AssetTypeCurrentPerformanceSourceService } from './asset-type-current-performance-source.service';

describe('AssetTypeCurrentPerformanceSourceService', () => {
  let service: AssetTypeCurrentPerformanceSourceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AssetTypeCurrentPerformanceSourceService],
    }).compile();

    service = module.get<AssetTypeCurrentPerformanceSourceService>(
      AssetTypeCurrentPerformanceSourceService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
