import { PartialType } from '@nestjs/mapped-types';
import { DeviceModelAttribute } from '../entities/device-model-attribute.entity';

export class CreateDeviceModelAttributeDto extends PartialType(DeviceModelAttribute) { }
