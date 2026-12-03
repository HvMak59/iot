import { Injectable } from '@nestjs/common';
import { CreateAssetTypeCurrentPerformanceSourceDto } from './dto/create-asset-type-current-performance-source.dto';
import { UpdateAssetTypeCurrentPerformanceSourceDto } from './dto/update-asset-type-current-performance-source.dto';

import serviceConfig from '../app_config/service.config.json';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { AssetTypeCurrentPerformanceSource } from './entities/asset-type-current-performance-source.entity';
import { FindAssetTypeCurrentPerformanceSourceDto } from './dto/find-asset-type-current-performance-source.dto';
import { FindAssetTypeCurrentPerformanceSourceByMultipleIDsDto } from './dto/find-asset-type-current-performance-source-by-multipleIDs.dto';
import { winstonServerLogger } from 'src/app_config/serverWinston.config';
import {
  DUPLICATE_RECORD,
  KEY_SEPARATOR,
  NO_RECORD,
} from 'src/app_config/constants';

@Injectable()
export class AssetTypeCurrentPerformanceSourceService {
  private serviceName = ''
  // serviceConfig.assetTypeCurrentPerformanceSource.serviceName;
  private readonly logger = winstonServerLogger(
    AssetTypeCurrentPerformanceSourceService.name,
  );
  // private relations = serviceConfig.assetTypeCurrentPerformanceSource.relations;
  private relations = [];
  constructor(
    @InjectRepository(AssetTypeCurrentPerformanceSource)
    private readonly repo: Repository<AssetTypeCurrentPerformanceSource>,
  ) { }

  async create(
    createAssetTypeCurrentPerformanceSourceDto: CreateAssetTypeCurrentPerformanceSourceDto,
  ) {
    this.logger.debug(
      `Inside ${this.create.name} service with input : ${JSON.stringify(
        createAssetTypeCurrentPerformanceSourceDto,
      )}`,
    );
    const fnName = this.create.name;
    const input = `Create Object : ${JSON.stringify(
      createAssetTypeCurrentPerformanceSourceDto,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    const whereObject: FindAssetTypeCurrentPerformanceSourceDto = {
      assetTypeId: createAssetTypeCurrentPerformanceSourceDto.assetTypeId,
      label: createAssetTypeCurrentPerformanceSourceDto.label,
      /* unitId:
        createAssetTypeCurrentPerformanceSourceDto.unitId ??
        createAssetTypeCurrentPerformanceSourceDto.unit?.id, */
    };
    whereObject.metricsAttributeId =
      createAssetTypeCurrentPerformanceSourceDto.metricsAttributeId ??
      createAssetTypeCurrentPerformanceSourceDto.metricsAttribute?.id ??
      IsNull();
    whereObject.unitId =
      createAssetTypeCurrentPerformanceSourceDto.unitId // ??
    //createAssetTypeCurrentPerformanceSourceDto.unit?.id ??
    IsNull();
    /* if (createAssetTypeCurrentPerformanceSourceDto.unitId) {
      whereObject.unitId = createAssetTypeCurrentPerformanceSourceDto.unitId;
    } else if (createAssetTypeCurrentPerformanceSourceDto.unit) {
      whereObject.unitId = createAssetTypeCurrentPerformanceSourceDto.unit.id;
    } */

    this.logger.debug(`${fnName}
      After checking for unit
      ${JSON.stringify(whereObject)}`);
    const result = await this.repo.findOne({
      where: whereObject,
    });
    if (result) {
      this.logger.error(
        `${fnName} : ${DUPLICATE_RECORD} : ${result.id} already exists`,
      );
      throw new Error(`${DUPLICATE_RECORD} : ${result.id} already exists`);
    } else {
      this.logger.debug(
        `${fnName} : No duplicate record found. Creating new record`,
      );
      const assetTypeCurrentPerformanceObj = this.repo.create(
        createAssetTypeCurrentPerformanceSourceDto,
      );
      return await this.repo.save(assetTypeCurrentPerformanceObj);
    }
  }

  async createBulk(
    createAssetTypeCurrentPerformanceSourceDTOs: CreateAssetTypeCurrentPerformanceSourceDto[],
  ) {
    const fnName = this.createBulk.name;
    const input = `Input : ${JSON.stringify([
      ...createAssetTypeCurrentPerformanceSourceDTOs,
    ])}`;
    this.logger.debug(fnName + KEY_SEPARATOR + input);

    const toBeCreatedRecords = [];

    for (const record of createAssetTypeCurrentPerformanceSourceDTOs) {
      const assetTypeId = record.assetTypeId ?? record.assetType?.id;
      const unitId = record.unitId // ?? record.unit?.id;
      const label = record.label;

      const searchObject: FindAssetTypeCurrentPerformanceSourceDto = {
        assetTypeId: assetTypeId,
        label: label,
        unitId: unitId ?? IsNull(),
      };

      const existingRecord = await this.repo.findOne({
        where: searchObject,
      });
      if (existingRecord) {
        this.logger.error(
          `${fnName} : ${DUPLICATE_RECORD} : ${existingRecord.id} already exists`,
        );
      } else {
        toBeCreatedRecords.push(this.repo.create(record));
      }
    }

    if (toBeCreatedRecords.length > 0) {
      const createdRecords = await this.repo.save(toBeCreatedRecords);

      this.logger.debug(
        `${fnName} : Successfully created ${createdRecords.length} records`,
      );
      return createdRecords;
    } else {
      this.logger.debug(`${fnName} : ${NO_RECORD}s to be added`);
      return [];
    }
  }

  findAll(
    searchCriteria: FindAssetTypeCurrentPerformanceSourceDto,
    relationsRequired: boolean = false,
  ) {
    const fnName = this.findAll.name;
    const input = `Input : Find AssetTypeCurrentPerformanceSource with SearchCrieteria : ${JSON.stringify(
      searchCriteria,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);
    const relations = relationsRequired ? this.relations : [];
    return this.repo.find({
      relations: relations,
      where: searchCriteria,
      order: { displayPriority: 'ASC', displayOrder: 'ASC' },
    });
    /* const msgTemplate = 'Find ' + this.serviceName + 's';
    //let relations = [];
    let relations = relationsRequired
      ? serviceConfig.assetTypeCurrentPerformanceSource.relations
      : [];
    return findAll<AssetTypeCurrentPerformanceSource>(
      this.repo,
      msgTemplate,
      relations,
      searchCriteria,
    ); */
    /* if (relationsRequired) {
      return findAll<AssetTypeCurrentPerformanceSource>(this.repo, msgTemplate, serviceConfig.AssetTypeCurrentPerformanceSource.relations, searchCriteria);  
    }
    else {
      return findAll<AssetTypeCurrentPerformanceSource>(this.repo, msgTemplate, [], searchCriteria);
    } */
    //return `This action returns all AssetTypeCurrentPerformanceSource`;
  }

  findByMultipleIDs(
    searchCriteria: FindAssetTypeCurrentPerformanceSourceByMultipleIDsDto,
  ) {
    const fnName = this.findByMultipleIDs.name;
    const input = `Input : Find AssetTypeCurrentPerformanceSource with Multiple IDs : ${JSON.stringify(
      searchCriteria,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    let assetIDs: string[] = [];
    if (searchCriteria.csvAssetIDs) {
      assetIDs = searchCriteria.csvAssetIDs.split(',');
      delete searchCriteria['csvAssetIDs'];
    }

    this.logger.debug(
      `After removing csvAssetIDs : ${JSON.stringify(searchCriteria)}`,
    );

    if (assetIDs.length > 0) {
      searchCriteria.assetCurrentPerformanceSources = {
        assetId: In(assetIDs),
      };
    }

    this.logger.debug(
      `After adding Asset Current Performance Srcs : ${JSON.stringify(
        searchCriteria,
      )}`,
    );

    return this.repo.find({
      where: searchCriteria,
      relations: {
        assetCurrentPerformanceSources: true,
      },
    });
  }

  findOneById(id: string) {
    const fnName = this.findOneById.name;
    const input = `Input : Find AssetTypeCurentPerformanceSource by id : ${id}`;
    this.logger.debug(fnName + KEY_SEPARATOR + input);

    return this.repo.findOne({ where: { id: id } });
  }

  findOne(
    searchCriteria: FindAssetTypeCurrentPerformanceSourceDto,
    relationsRequired: boolean = false,
  ) {
    const fnName = this.findOne.name;
    const input = `Input : Find AssetTypeCurentPerformanceSource with searchCriteria : ${JSON.stringify(
      searchCriteria,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);
    const relations = relationsRequired ? this.relations : [];

    return this.repo.findOne({ where: searchCriteria, relations: relations });
  }

  async update(
    id: string,
    updateAssetTypeCurrentPerformanceSourceDto: UpdateAssetTypeCurrentPerformanceSourceDto,
  ) {
    const fnName = this.update.name;
    const input = `Input : Id : ${id}, Update Object : ${JSON.stringify(
      updateAssetTypeCurrentPerformanceSourceDto,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    /* if (
      updateAssetTypeCurrentPerformanceSourceDto.assetTypeId ||
      updateAssetTypeCurrentPerformanceSourceDto.label ||
      updateAssetTypeCurrentPerformanceSourceDto.unitId
    ) {
      this.logger.error(
        `${fnName} : You can't update assetTypeId, label and unitId`,
      );
      throw new Error(`You can't update assetTypeId, label and unitId`);
    } else  */ if (updateAssetTypeCurrentPerformanceSourceDto.id == null) {
      this.logger.debug(
        `${fnName} : AssetTypeCurrentPerformanceSource Id not found in updateAssetTypeCurrentPerformanceSource`,
      );
      updateAssetTypeCurrentPerformanceSourceDto.id = id;
    } else if (updateAssetTypeCurrentPerformanceSourceDto.id != id) {
      this.logger.error(
        `${fnName} : AssetTypeCurrentPerformanceSource Id : ${id} and Update AssetTypeCurrentPerformanceSource Object Id : ${updateAssetTypeCurrentPerformanceSourceDto.id} do not match`,
      );
      throw new Error(
        `AssetTypeCurrentPerformanceSource Id : ${id} and Update AssetTypeCurrentPerformanceSource Object Id : ${updateAssetTypeCurrentPerformanceSourceDto.id} do not match`,
      );
    }
    const mergedAssetTypeCurrentPerformanceSource = await this.repo.preload(
      updateAssetTypeCurrentPerformanceSourceDto,
    );

    if (mergedAssetTypeCurrentPerformanceSource == null) {
      this.logger.error(
        `${fnName} : ${NO_RECORD} : AssetTypeCurrentPerformanceSource id : ${id} not found`,
      );
      throw new Error(
        `${NO_RECORD} : AssetTypeCurrentPerformanceSource id : ${id} not found`,
      );
    } else {
      this.logger.debug(
        `${fnName} : Merged AssetTypeCurrentPerformanceSource is : ${JSON.stringify(
          mergedAssetTypeCurrentPerformanceSource,
        )}`,
      );

      return await this.repo.save(mergedAssetTypeCurrentPerformanceSource);
    }
  }

  /* delete(id: string) {
    const msgTemplate = 'Delete ' + this.serviceName;
    return deleteRec<AssetTypeCurrentPerformanceSource>(
      this.repo,
      id,
      msgTemplate,
    );
  } */

  async delete(id: string) {
    const fnName = this.delete.name;
    const input = `Input : AssetTypeCurentPerformanceSource Id : ${id} to be deleted`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    const result = await this.repo.delete(id);
    if (result.affected === 0) {
      this.logger.error(
        `${fnName} : ${NO_RECORD} : AssetTypeCurrentPerformance id : ${id} not found`,
      );
      throw new Error(
        `${NO_RECORD} : AssetTypeCurrentPerformance id : ${id} not found`,
      );
    } else {
      this.logger.debug(
        `${fnName} : AssetTypeCurrentPerformance id : ${id} deleted successfully`,
      );
      return result;
    }
  }

  async softDelete(
    id: string,
    assetTypeCurentPerformanceSourceToBeDeleted: AssetTypeCurrentPerformanceSource,
  ) {
    const fnName = this.softDelete.name;
    const input = `Input : AssetTypeCurentPerformanceSource id : ${id} to be softDeleted`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    await this.repo.save(assetTypeCurentPerformanceSourceToBeDeleted);
    const result = await this.repo.softDelete(id);

    if (result.affected === 0) {
      this.logger.error(
        `${fnName} : ${NO_RECORD} : AssetTypeCurrentPerformance id : ${id} not found`,
      );
      throw new Error(
        `${NO_RECORD} : AssetTypeCurrentPerformance id : ${id} not found`,
      );
    } else {
      this.logger.debug(
        `${fnName} : AssetTypeCurrentPerformance id : ${id} softDeleted successfully`,
      );
      return result;
    }
  }

  /* softDelete(id: string) {
    const msgTemplate = 'Soft delete ' + this.serviceName;
    return softDelete<AssetTypeCurrentPerformanceSource>(
      this.repo,
      id,
      msgTemplate,
    );
  } */

  async restore(id: string) {
    const fnName = this.restore.name;
    const input = `Input : AssetTypeCurentPerformanceSource id : ${id} to be restored`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    const result = await this.repo.restore(id);
    if (result.affected === 0) {
      this.logger.error(
        `${fnName} : ${NO_RECORD} : AssetTypeCurrentPerformance id : ${id} not found`,
      );
      throw new Error(
        `${NO_RECORD} : AssetTypeCurrentPerformance id : ${id} not found`,
      );
    } else {
      this.logger.debug(
        `${fnName} : AssetTypeCurrentPerformance id: ${id} restored successfully`,
      );
      let restored = await this.findOneById(id);
      restored!.deletedBy = undefined;
      this.repo.save(restored!);
      return restored;
    }
  }

  /* restore(id: string) {
    const msgTemplate = 'Restore ' + this.serviceName;
    return restore<AssetTypeCurrentPerformanceSource>(
      this.repo,
      id,
      msgTemplate,
    );
  } */

  /* remove(id: number) {
    return `This action removes a #${id} assetTypeCurrentPerformanceSource`;
  } */
}
