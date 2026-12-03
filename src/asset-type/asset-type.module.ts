import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetType } from './entities/asset-type.entity';

@Module({
    imports: [TypeOrmModule.forFeature([AssetType])],
    controllers: [],
    providers: [],
    exports: []
})
export class AssetTypeModule { }
