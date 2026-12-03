import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import {
  KEY_SEPARATOR,
  USER_NOT_IN_REQUEST_HEADER,
} from 'src/app_config/constants';
import { winstonServerLogger } from 'src/app_config/serverWinston.config';
import { Response } from 'express';
import { getTryCatchErrorStr } from 'src/utils/others';
import { UserId } from 'src/utils/req-user-id.decorator';
import { AssetTypeCurrentPerformanceSourceService } from './asset-type-current-performance-source.service';
import { CreateAssetTypeCurrentPerformanceSourceDto } from './dto/create-asset-type-current-performance-source.dto';
import { FindAssetTypeCurrentPerformanceSourceByMultipleIDsDto } from './dto/find-asset-type-current-performance-source-by-multipleIDs.dto';
import { FindAssetTypeCurrentPerformanceSourceDto } from './dto/find-asset-type-current-performance-source.dto';
import { UpdateAssetTypeCurrentPerformanceSourceDto } from './dto/update-asset-type-current-performance-source.dto';

@Controller('asset-type-current-performance-source')
export class AssetTypeCurrentPerformanceSourceController {
  private readonly logger = winstonServerLogger(
    AssetTypeCurrentPerformanceSourceController.name,
  );
  constructor(
    private readonly assetTypeCurrentPerformanceSourceService: AssetTypeCurrentPerformanceSourceService,
  ) { }

  @Post()
  async create(
    @UserId() userId: string,
    @Body()
    createAssetTypeCurrentPerformanceSourceDto: CreateAssetTypeCurrentPerformanceSourceDto,
  ) {
    const fnName = this.create.name;
    const input = `Input : ${JSON.stringify(
      createAssetTypeCurrentPerformanceSourceDto,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    if (userId == null) {
      this.logger.error(fnName + KEY_SEPARATOR + USER_NOT_IN_REQUEST_HEADER);
      throw new Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      createAssetTypeCurrentPerformanceSourceDto.createdBy = userId;
      this.logger.debug(`${fnName} : Calling create service`);
      return await this.assetTypeCurrentPerformanceSourceService.create(
        createAssetTypeCurrentPerformanceSourceDto,
      );
    }
  }

  @Post('bulk')
  async createBulk(
    @UserId() userId: string,
    @Body()
    createAssetTypeCurrentPerformanceSourceDTOs: CreateAssetTypeCurrentPerformanceSourceDto[],
  ) {
    const fnName = this.createBulk.name;
    const input = `Input : ${JSON.stringify([
      ...createAssetTypeCurrentPerformanceSourceDTOs,
    ])}`;
    this.logger.debug(fnName + KEY_SEPARATOR + input);

    if (userId == null) {
      this.logger.error(fnName + KEY_SEPARATOR + USER_NOT_IN_REQUEST_HEADER);
      throw new Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      for (const record of createAssetTypeCurrentPerformanceSourceDTOs) {
        record.createdBy = userId;
      }
      this.logger.debug(`${fnName} : Calling createBulk service`);
      return await this.assetTypeCurrentPerformanceSourceService.createBulk(
        createAssetTypeCurrentPerformanceSourceDTOs,
      );
    }
  }

  @Get()
  async findAll(
    @Query() searchCriteria: FindAssetTypeCurrentPerformanceSourceDto,
  ) {
    const fnName = this.findAll.name;
    const input = `Input : Find AssetTypeCurrentPerformanceSource with SearchCrieteria : ${JSON.stringify(
      searchCriteria,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);
    this.logger.debug(`${fnName} : Calling findAll service`);

    return await this.assetTypeCurrentPerformanceSourceService.findAll(
      searchCriteria,
    );
  }

  @Get('findOneById')
  async findOneById(@Query('id') id: string) {
    const fnName = this.findOneById.name;
    const input = `Input : Find AssetTypeCurentPerformanceSource by id : ${id}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);
    this.logger.debug(`${fnName} : Calling findOneById service`);

    return await this.assetTypeCurrentPerformanceSourceService.findOneById(id);
  }

  @Get('byMultipleIDs')
  async findByMultipleIDs(
    @Query()
    searchCriteria: FindAssetTypeCurrentPerformanceSourceByMultipleIDsDto,
  ) {
    const fnName = this.findByMultipleIDs.name;
    const input = `Input : find assetTypeCurrentPerformaceSource with searchCriteria : ${searchCriteria}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    return await this.assetTypeCurrentPerformanceSourceService.findByMultipleIDs(
      searchCriteria,
    );
  }

  @Get('findOne')
  async findOne(
    @Query() searchCriteria: FindAssetTypeCurrentPerformanceSourceDto,
  ) {
    const fnName = this.findOne.name;
    const input = `Input : Find AssetTypeCurentPerformanceSource with searchCriteria : ${JSON.stringify(
      searchCriteria,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);
    this.logger.debug(`${fnName} : Calling findOne service`);

    return await this.assetTypeCurrentPerformanceSourceService.findOne(
      searchCriteria,
    );
  }

  /* Pending virtual device id changes */
  /* @Get('withSelectedAssets')
  findWithSelectedAssets(
    @Query('assetTypeID') assetTypeID: string,
    @Query('csvAssetIDs') csvAssetIDs: string,
    @Query('onlyCapacity') onlyCapacity: boolean,
    @Query('displayOnlyForAssetType') displayOnlyForAssetType: boolean,
  ) {
    return this.assetTypeCurrentPerformanceSourceService.findWithSelectedAssets(
      assetTypeID,
      csvAssetIDs,
      onlyCapacity,
      displayOnlyForAssetType,
    );
    //const assetIDs = csvAssetIDs.split(',');
  } */

  @Get('relations')
  async findAllWthRelations(
    @Query() searchCriteria: FindAssetTypeCurrentPerformanceSourceDto,
  ) {
    const fnName = this.findAllWthRelations.name;
    const input = `Input : Find assetTypeCurrentPerformanceSource with searchCriteria : ${JSON.stringify(
      searchCriteria,
    )}`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    const relationsRequired = true;
    return await this.assetTypeCurrentPerformanceSourceService.findAll(
      searchCriteria,
      relationsRequired,
    );
  }

  /* @Get(':id')
  findOne(@Param('id') id: string) {
    return this.assetTypeCurrentPerformanceSourceService.findOne(id);
  } */

  @Patch() // changed from param to query
  async update(
    @UserId() userId: string,
    @Query('id') id: string,
    @Body()
    updateAssetTypeCurrentPerformanceSourceDto: UpdateAssetTypeCurrentPerformanceSourceDto,
  ) {
    const fnName = this.update.name;
    const input = `Input : Id : ${id}, Update Object : ${JSON.stringify(
      updateAssetTypeCurrentPerformanceSourceDto,
    )}`;
    this.logger.debug(fnName + KEY_SEPARATOR + input);
    if (userId == null) {
      this.logger.error(fnName + KEY_SEPARATOR + USER_NOT_IN_REQUEST_HEADER);
      throw Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      updateAssetTypeCurrentPerformanceSourceDto.updatedBy = userId;
      return await this.assetTypeCurrentPerformanceSourceService.update(
        id,
        updateAssetTypeCurrentPerformanceSourceDto,
      );
    }
  }

  @Patch('restore')
  async restore(@UserId() userId: string, @Query('id') id: string) {
    const fnName = this.restore.name;
    const input = `Input : AssetTypeCurentPerformanceSource id : ${id} to be restored`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);
    if (userId == null) {
      this.logger.error(fnName + KEY_SEPARATOR + USER_NOT_IN_REQUEST_HEADER);
      throw new Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      return await this.assetTypeCurrentPerformanceSourceService.restore(id);
    }
  }

  @Delete()
  async remove(@UserId() userId: string, @Query('id') id: string) {
    const fnName = this.remove.name;
    const input = `Input : AssetTypeCurentPerformanceSource Id : ${id} to be deleted`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    if (userId == null) {
      this.logger.error(fnName + KEY_SEPARATOR + USER_NOT_IN_REQUEST_HEADER);
      throw new Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      return await this.assetTypeCurrentPerformanceSourceService.delete(id);
    }
  }

  @Delete('softDelete')
  async softDelete(@UserId() userId: string, @Query('id') id: string) {
    const fnName = this.softDelete.name;
    const input = `Input : AssetTypeCurentPerformanceSource id : ${id} to be softDeleted`;

    this.logger.debug(fnName + KEY_SEPARATOR + input);

    if (userId == null) {
      this.logger.error(fnName + KEY_SEPARATOR + USER_NOT_IN_REQUEST_HEADER);
      throw new Error(USER_NOT_IN_REQUEST_HEADER);
    } else {
      let assetTypeCurentPerformanceSourceToBeDeleted =
        await this.assetTypeCurrentPerformanceSourceService.findOneById(id);
      if (!assetTypeCurentPerformanceSourceToBeDeleted) {
        assetTypeCurentPerformanceSourceToBeDeleted!.deletedBy = userId;
        this.logger.debug(`${fnName} : Calling softDelete service`);
        return await this.assetTypeCurrentPerformanceSourceService.softDelete(
          id,
          assetTypeCurentPerformanceSourceToBeDeleted!,
        );
      } else {
        const errMsg = `AssetTypeCurentPerformanceSource not found with id : ${id}`;
        this.logger.error(`${fnName} : ${errMsg}`);
        throw new Error(errMsg);
      }
    }
  }
}
