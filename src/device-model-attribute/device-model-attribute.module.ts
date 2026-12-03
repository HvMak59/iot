import { Module } from '@nestjs/common';
import { DeviceModelAttributeService } from './device-model-attribute.service';
import { DeviceModelAttributeController as DeviceModelAttributeController } from './device-model-attribute.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeviceModelAttribute } from './entities/device-model-attribute.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DeviceModelAttribute])],
  controllers: [DeviceModelAttributeController],
  providers: [DeviceModelAttributeService],
})
export class DeviceModelAttributeModule {}
