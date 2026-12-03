import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
// import { CreateDeviceModelAttributeDto } from './dto/create-device-model-attribute.dto';
// import { UpdateDeviceModelAttributeDto } from './dto/update-device-model-attribute.dto';

import serviceConfig from 'src/app_config/service.config.json';
// import { DeviceModelAttribute } from './entities/device-model-attribute.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptions, FindOptionsWhere, In, Repository } from 'typeorm';
import { getTryCatchErrorStr } from 'src/utils/others';
// import { FindDeviceModelAttributeDto } from './dto/find-device-model-attribute.dto';
// import {
//   deleteRec,
//   findAll,
//   restore,
//   softDelete,
// } from 'utils/cmnFn.repository';
import { FindDeviceModelAttributesByMultipleIDsDto } from './dto/find-device-model-attributes-by-multipleIDs.dto';
import { Response } from 'express';
import { winstonServerLogger } from 'src/app_config/serverWinston.config';
import {
  KEY_SEPARATOR,
  DUPLICATE_RECORD,
  NO_RECORD,
} from 'src/app_config/constants';
import { MetricsAttribute } from 'src/metrics-attribute/entities/metrics-attribute.entity';
import { find } from 'lodash';
import { DeviceModelAttribute } from './entities/device-model-attribute.entity';
import { CreateDeviceModelAttributeDto } from './dto/create-device-model-attribute.dto';
import { FindDeviceModelAttributeDto } from './dto/find-device-model-attribute.dto';
import { UpdateDeviceModelAttributeDto } from './dto/update-device-model-attribute.dto';

@Injectable()
export class DeviceModelAttributeService {
  // private serviceName = serviceConfig.deviceModelAttribute.serviceName;
  private serviceName = 'DeviceModelAttributeService';
  private readonly logger = winstonServerLogger(
    DeviceModelAttributeService.name,
  );

  constructor(
    @InjectRepository(DeviceModelAttribute)
    private readonly repo: Repository<DeviceModelAttribute>,
  ) { }

  async create(createDeviceModelAttributeDto: CreateDeviceModelAttributeDto) {
    const fnName = this.create.name;
    const input = `Input : Create object : ${JSON.stringify(
      createDeviceModelAttributeDto,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    const createObj = this.repo.create(createDeviceModelAttributeDto);
    return this.repo.save(createObj);

    // const deviceModelId =
    //   createDeviceModelAttributeDto.deviceModelId ??
    //   createDeviceModelAttributeDto.deviceModel?.id;
    // const metricsAttributeId =
    //   createDeviceModelAttributeDto.metricsAttributeId ??
    //   createDeviceModelAttributeDto.metricsAttribute?.id;

    // const result = await this.repo.findOne({
    //   where: {
    //     deviceModelId: deviceModelId,
    //     metricsAttributeId: metricsAttributeId,
    //   },
    // });

    // if (result) {
    //   this.logger.error(
    //     `${fnName} : ${DUPLICATE_RECORD} : ${result.id} already exists`,
    //   );
    //   throw new Error(`${DUPLICATE_RECORD} : ${result.id} already exists`);
    // } else {
    //   const deviceModelAttribute = this.repo.create(
    //     createDeviceModelAttributeDto,
    //   );
    //   this.logger.debug(`${fnName} : ${JSON.stringify(result)} created`);
    //   return await this.repo.save(deviceModelAttribute);
    // }
  }

  findAll(
    searchCriteria: FindDeviceModelAttributeDto,
    relationsRequired: boolean = false,
  ) {
    const fnName = this.findAll.name;
    this.logger.debug(`${fnName} : Start`);
    // let relations = relationsRequired
    // ? serviceConfig.deviceModelAttribute.relations
    // : [];
    // return findAll<DeviceModelAttribute>(
    //   this.repo,
    //   fnName,
    //   relations,
    //   searchCriteria,
    // );
  }

  findOne(
    searchCriteria: FindDeviceModelAttributeDto,
    relationsRequired: boolean = false,
  ) {
    const fnName = this.findOne.name;
    this.logger.debug(`${fnName} : Start`);
    // let relations = relationsRequired
    //   ? serviceConfig.deviceModelAttribute.relations
    //   : [];
    return this.repo.findOne({
      where: searchCriteria,
      // relations: relations,
    });
  }

  findByMultipleIDs(
    findCriteria: FindDeviceModelAttributesByMultipleIDsDto,
    relationsRequired: boolean = false,
  ) {
    const fnName = this.findByMultipleIDs.name;
    let searchCriteria: FindOptionsWhere<DeviceModelAttribute> = {};
    this.logger.debug(`${fnName} : Start`);
    // let relations = relationsRequired
    //   ? serviceConfig.deviceModelAttribute.relations
    //   : [];
    findCriteria.csvDeviceModelIDs
      ? (searchCriteria = {
        deviceModelId: In(findCriteria.csvDeviceModelIDs.split(',')),
      })
      : null;
    if (findCriteria.csvAttributes) {
      searchCriteria.metricsAttribute = {
        id: In(findCriteria.csvAttributes.split(',')),
      };
    }
    return this.repo.find({
      where: searchCriteria,
      // relations: relations,
    });
  }

  findOneById(id: string) {
    const fnName = this.findOneById.name;
    const input = `Input : Find DeviceModelAttribute by id : ${id}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    return this.repo.findOneBy({ id: id });
  }

  async update(
    id: string,
    // id:number,
    updateDeviceModelAttributeDto: UpdateDeviceModelAttributeDto,
  ) {
    const fnName = this.update.name;
    const input = `Input : Update Object : ${JSON.stringify(
      updateDeviceModelAttributeDto,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    if (updateDeviceModelAttributeDto.id == null) {
      this.logger.debug(
        `${fnName} : DeviceModelAttribute Id not found in updateDeviceModelAttributeDto`,
      );
      updateDeviceModelAttributeDto.id = id;
    } else if (updateDeviceModelAttributeDto.id != id) {
      this.logger.error(
        `${fnName} : DeviceModelAttribute Id : ${id} and Update DeviceModelAttribute Object Id : ${updateDeviceModelAttributeDto.id} do not match`,
      );
      throw new Error(
        `DeviceModelAttribute Id : ${id} and Update DeviceModelAttribute Object Id : ${updateDeviceModelAttributeDto.id} do not match`,
      );
    }
    const mergedDeviceModelAttribute = await this.repo.preload(
      updateDeviceModelAttributeDto,
    );
    if (mergedDeviceModelAttribute == null) {
      this.logger.error(
        `${fnName} : ${NO_RECORD} : DeviceModelAttribute id : ${id} not found`,
      );
      throw new Error(
        `${NO_RECORD} : DeviceModelAttribute id : ${id} not found`,
      );
    } else {
      this.logger.debug(
        `${fnName} : Merged DeviceModelAttribute is : ${JSON.stringify(
          mergedDeviceModelAttribute,
        )}`,
      );

      return await this.repo.save(mergedDeviceModelAttribute);
    }
  }

  async delete(id: string) {
    const fnName = this.delete.name;
    const input = `Input : DeviceModelAttribute id : ${id} to be deleted`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    const result = await this.repo.delete(id);
    if (result.affected === 0) {
      this.logger.error(
        `${fnName} : ${NO_RECORD} : DeviceModelAttribute id : ${id} not found`,
      );
      throw new Error(
        `${NO_RECORD} : DeviceModelAttribute id : ${id} not found`,
      );
    } else {
      this.logger.debug(
        `${fnName} : DeviceModelAttribute id : ${id} deleted successfully`,
      );
      return result;
    }
  }

  async softDelete(
    id: string,
    deviceModelAttributeToBeDeleted: DeviceModelAttribute,
  ) {
    const fnName = this.softDelete.name;
    const input = `Input : DeviceModelAttribute id : ${id} to be soft deleted`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    await this.repo.save(deviceModelAttributeToBeDeleted);
    const result = await this.repo.softDelete(id);

    if (result.affected === 0) {
      this.logger.error(
        `${fnName} : ${NO_RECORD} : DeviceModelAttribute id : ${id} not found`,
      );
      throw new Error(
        `${NO_RECORD} : DeviceModelAttribute id : ${id} not found`,
      );
    } else {
      this.logger.debug(
        `${fnName} : DeviceModelAttribute id : ${id} softDeleted successfully`,
      );
      return result;
    }
  }

  async restore(id: string) {
    const fnName = this.restore.name;
    const input = `Input : DeviceModelAttribute id ${id} to be restored`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    const result = await this.repo.restore(id);
    if (result.affected === 0) {
      this.logger.error(
        `${fnName} : ${NO_RECORD} : DeviceModelAttribute id : ${id} not found`,
      );
      throw new Error(
        `${NO_RECORD} : DeviceModelAttribute id : ${id} not found`,
      );
    } else {
      this.logger.debug(
        `${fnName} : DeviceModelAttribute id : ${id} restored successfully`,
      );
      const restored = await this.findOneById(id);
      restored!.deletedBy = undefined;
      this.repo.save(restored!);
      return restored;
    }
  }
}
