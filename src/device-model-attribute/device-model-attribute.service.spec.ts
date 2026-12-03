import { Test, TestingModule } from '@nestjs/testing';
import { DeviceModelAttributeService } from './device-model-attribute.service';

describe('DeviceModelAttributeService', () => {
  let service: DeviceModelAttributeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DeviceModelAttributeService],
    }).compile();

    service = module.get<DeviceModelAttributeService>(
      DeviceModelAttributeService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
