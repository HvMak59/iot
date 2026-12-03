import { PartialType } from '@nestjs/mapped-types';
import { DeviceModelAttribute } from '../entities/device-model-attribute.entity';
import { FindOptionsWhere } from 'typeorm';

export class FindDeviceModelAttributeDto
  implements FindOptionsWhere<DeviceModelAttribute> {}
