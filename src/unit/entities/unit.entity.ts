import { AuditDateTime } from 'src/audit_attribute/entities/audit_date_time.entity';
import { DeviceModelAttribute } from 'src/device-model-attribute/entities/device-model-attribute.entity';
import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
// import { Asset } from '../../../src/asset/entities/asset.entity';
import { AssetTypeCurrentPerformanceSource } from 'src/asset-type-current-performance-source/entities/asset-type-current-performance-source.entity';
import { DeviceTypeMetricsAttribute } from 'src/device-type-metrics-attribute/entities/device-type-metrics-attribute.entity';
import { DeviceModel } from 'src/device-model/entities/device-model.entity';
import { Asset } from 'src/asset/entities/asset.entity';

@Entity()
export class Unit {
  @PrimaryColumn()
  id: string;

  @OneToMany(
    () => DeviceModelAttribute,
    (deviceModelAttribute) => deviceModelAttribute.unit,
  )
  deviceModelAttributes: DeviceModelAttribute[];

  @Column(() => AuditDateTime)
  auditDateTime: AuditDateTime;

  @Column({ default: 'System' })
  createdBy: string;

  @Column({ nullable: true })
  updatedBy?: string;

  @Column({ nullable: true })
  deletedBy?: string;

  @OneToMany(() => Asset, (asset) => asset.capacityUnit, { nullable: true })
  assets: Asset[];

  @OneToMany(() => DeviceModel, (deviceModel) => deviceModel.capacityUnit, {
    nullable: true,
  })
  deviceModels: DeviceModel[];

  @OneToMany(
    () => AssetTypeCurrentPerformanceSource,
    (assetTypeCurrentPerformanceSource) =>
      assetTypeCurrentPerformanceSource.unit,
    { nullable: true },
  )
  assetTypeCurrentPerformanceSources: AssetTypeCurrentPerformanceSource[];

  @OneToMany(
    () => DeviceTypeMetricsAttribute,
    (DeviceTypeMetricsAttribute) => DeviceTypeMetricsAttribute.unit,
  )
  deviceTypeMetricsAttributes: DeviceTypeMetricsAttribute[];
}
