import { Test, TestingModule } from '@nestjs/testing';
import { DeviceModelAttributeController as DeviceModelAttributeController } from './device-model-attribute.controller';
import { DeviceModelAttributeService } from './device-model-attribute.service';

describe('DeviceModelAttributeController', () => {
  let controller: DeviceModelAttributeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeviceModelAttributeController],
      providers: [DeviceModelAttributeService],
    }).compile();

    controller = module.get<DeviceModelAttributeController>(
      DeviceModelAttributeController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
