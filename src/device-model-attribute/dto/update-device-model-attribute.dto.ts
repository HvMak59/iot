import { PartialType } from '@nestjs/mapped-types';
import { CreateDeviceModelAttributeDto } from './create-device-model-attribute.dto';

export class UpdateDeviceModelAttributeDto extends PartialType(
  CreateDeviceModelAttributeDto,
) {}
