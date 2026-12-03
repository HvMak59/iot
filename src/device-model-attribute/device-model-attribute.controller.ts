import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Res,
} from '@nestjs/common';
import {
  KEY_SEPARATOR,
  NO_RECORD,
  USER_NOT_IN_REQUEST_HEADER,
} from 'src/app_config/constants';
import { winstonServerLogger } from 'src/app_config/serverWinston.config';
import { Response } from 'express';
import { UserId } from 'src/utils/req-user-id.decorator';
import { DeviceModelAttributeService } from './device-model-attribute.service';
// import { CreateDeviceModelAttributeDto } from './dto/create-device-model-attribute.dto';
import { FindDeviceModelAttributeDto } from './dto/find-device-model-attribute.dto';
import { FindDeviceModelAttributesByMultipleIDsDto } from './dto/find-device-model-attributes-by-multipleIDs.dto';
import { UpdateDeviceModelAttributeDto } from './dto/update-device-model-attribute.dto';
import { CreateDeviceModelAttributeDto } from './dto/create-device-model-attribute.dto';

@Controller('device-model-attribute')
export class DeviceModelAttributeController {
  private readonly logger = winstonServerLogger(
    DeviceModelAttributeController.name,
  );
  constructor(
    private readonly deviceModelAttributeService: DeviceModelAttributeService,
  ) { }

  @Post()
  async create(
    @UserId() userId: string,
    @Body()
    createDeviceModelAttributeUnitDto: CreateDeviceModelAttributeDto,
  ) {
    const fnName = 'create()';
    const input = `Input : ${JSON.stringify(
      createDeviceModelAttributeUnitDto,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    if (userId == null) {
      this.logger.error(fnName + KEY_SEPARATOR + USER_NOT_IN_REQUEST_HEADER);
      throw new Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      createDeviceModelAttributeUnitDto.createdBy = userId;
      return await this.deviceModelAttributeService.create(
        createDeviceModelAttributeUnitDto,
      );
    }
  }

  @Get()
  async findAll(
    @Query() findDeviceModelAttributeUnit: FindDeviceModelAttributeDto,
  ) {
    const fnName = this.findAll.name;
    const input = `Input : ${JSON.stringify(findDeviceModelAttributeUnit)}`;
    this.logger.debug(`${fnName} : ${input}`);
    return await this.deviceModelAttributeService.findAll(
      findDeviceModelAttributeUnit,
    );
  }

  @Get('relations')
  async findAllWithRelations(
    @Query() findDeviceModelAttributeUnit: FindDeviceModelAttributeDto,
  ) {
    const fnName = this.findAllWithRelations.name;
    const input = `Input : ${JSON.stringify(findDeviceModelAttributeUnit)}`;
    this.logger.debug(`${fnName} : ${input}`);
    const relationsRequired = true;
    return await this.deviceModelAttributeService.findAll(
      findDeviceModelAttributeUnit,
      relationsRequired,
    );
  }

  @Get('findOne')
  async findOne(
    @Query() findDeviceModelAttributeUnit: FindDeviceModelAttributeDto,
  ) {
    const fnName = this.findOne.name;
    const input = `Input : ${JSON.stringify(findDeviceModelAttributeUnit)}`;
    this.logger.debug(`${fnName} : ${input}`);
    return await this.deviceModelAttributeService.findOne(
      findDeviceModelAttributeUnit,
    );
  }

  @Get('findOne/relations')
  async findOneWithRelations(
    @Query() findDeviceModelAttributeUnit: FindDeviceModelAttributeDto,
  ) {
    const fnName = this.findOneWithRelations.name;
    const input = `Input : ${JSON.stringify(findDeviceModelAttributeUnit)}`;
    this.logger.debug(`${fnName} : ${input}`);
    const relationsRequired = true;
    return await this.deviceModelAttributeService.findOne(
      findDeviceModelAttributeUnit,
      relationsRequired,
    );
  }

  @Get('findOneById')
  async findOneById(@UserId() userId: string, @Query('id') id: string) {
    const fnName = this.findOneById.name;
    const input = `Input : id : ${id}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    return await this.deviceModelAttributeService.findOneById(id);
  }

  @Get('multipleIDs')
  async findByCSVIDs(
    @Query()
    findDeviceModelAttributesByMultipleIDsDtovIDs: FindDeviceModelAttributesByMultipleIDsDto,
  ) {
    const fnName = this.findByCSVIDs.name;
    const input = `Input : ${JSON.stringify(
      findDeviceModelAttributesByMultipleIDsDtovIDs,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);
    return await this.deviceModelAttributeService.findByMultipleIDs(
      findDeviceModelAttributesByMultipleIDsDtovIDs,
    );
  }

  @Get('multipleIDs/relations')
  async findByCSVIDsWithRelations(
    @Query()
    findDeviceModelAttributesByMultipleIDsDtovIDs: FindDeviceModelAttributesByMultipleIDsDto,
  ) {
    const relationsRequired = true;
    const fnName = this.findByCSVIDsWithRelations.name;
    const input = `Input : ${JSON.stringify(
      findDeviceModelAttributesByMultipleIDsDtovIDs,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);
    return await this.deviceModelAttributeService.findByMultipleIDs(
      findDeviceModelAttributesByMultipleIDsDtovIDs,
      relationsRequired,
    );
  }

  @Patch()
  async update(
    @UserId() userId: string,
    @Query('id') id: string,
    @Body()
    updateDeviceModelAttributeDto: UpdateDeviceModelAttributeDto,
  ) {
    const fnName = this.update.name;
    const input = `Input : Id : ${id}, Update Object : ${JSON.stringify(
      updateDeviceModelAttributeDto,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    if (userId == null) {
      this.logger.error(fnName + KEY_SEPARATOR + USER_NOT_IN_REQUEST_HEADER);
      throw Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      updateDeviceModelAttributeDto.updatedBy = userId;

      return await this.deviceModelAttributeService.update(
        id,
        updateDeviceModelAttributeDto,
      );
    }
  }

  @Delete()
  // @Delete(':id')    changed from param to query
  async remove(@UserId() userId: string, @Query('id') id: string) {
    const fnName = this.remove.name;
    const input = `Input : DeviceModelAttribute id : ${id} to be deleted`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    if (userId == null) {
      this.logger.error('User is not available in request header');
      throw new Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      this.logger.debug('Calling delete service');
      return await this.deviceModelAttributeService.delete(id);
    }
  }

  // @Delete('softDelete/:id')   changed from param to query
  @Delete('softDelete')
  async softDelete(@UserId() userId: string, @Query('id') id: string) {
    const fnName = this.softDelete.name;
    const input = `Input : DeviceModelAttribute id : ${id} to be soft deleted`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    if (userId == null) {
      this.logger.error(fnName + KEY_SEPARATOR + USER_NOT_IN_REQUEST_HEADER);
      throw new Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      let deviceModelAttributeToBeDeleted =
        await this.deviceModelAttributeService.findOneById(id);
      if (deviceModelAttributeToBeDeleted) {
        deviceModelAttributeToBeDeleted.deletedBy = userId;
        return await this.deviceModelAttributeService.softDelete(
          id,
          deviceModelAttributeToBeDeleted,
        );
      } else {
        this.logger.error(
          `${fnName} : ${NO_RECORD} : DeviceModelAttribute id ${id} not found`,
        );
        throw new Error(
          `${NO_RECORD} : DeviceModelAttribute id ${id} not found`,
        );
      }
    }
  }

  // @Patch('restore/:id')    changed from param to query
  @Patch('restore')
  async restore(@UserId() userId: string, @Query('id') id: string) {
    const fnName = this.restore.name;
    const input = `Input : DeviceModelAttribute id ${id} to be restored`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    if (userId == null) {
      this.logger.error(fnName + KEY_SEPARATOR + USER_NOT_IN_REQUEST_HEADER);
      throw new Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      return await this.deviceModelAttributeService.restore(id);
    }
  }
}
