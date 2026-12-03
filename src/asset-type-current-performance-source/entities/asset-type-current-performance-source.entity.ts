// import { AssetType } from '../../asset-type/entities/asset-type.entity';
// import { AuditDateTime } from '../../audit_attribute/entities/audit_date_time.entity';
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
// import { AssetCurrentPerformanceSource } from '../../asset-current-performance-source/entities/asset-current-performance-source.entity';
import { IsIn } from 'class-validator';
// import { Unit } from '../../unit/entities/unit.entity';
import { DisplayPriority } from 'src/utils/enums';
import { KEY_SEPARATOR } from 'src/app_config/constants';
// import { MetricsAttribute } from '../../../src/metrics-attribute/entities/metrics-attribute.entity';
import { AssetType } from 'src/asset-type/entities/asset-type.entity';
import { AssetCurrentPerformanceSource } from 'src/asset-current-performance-source/entities/asset-current-performance-source.entity';
import { MetricsAttribute } from 'src/metrics-attribute/entities/metrics-attribute.entity';
import { AuditDateTime } from 'src/audit_attribute/entities/audit_date_time.entity';
import { Unit } from 'src/unit/entities/unit.entity';

@Entity()
//@Unique(['assetTypeId', 'label', 'unitId'])
export class AssetTypeCurrentPerformanceSource {
  constructor(
    assetTypeCurrentPerformanceSource: Partial<AssetTypeCurrentPerformanceSource>,
  ) {
    let inputAssetTypeCurrentPerformanceSource;
    /*  assetTypeCurrentPerformanceSource
      ? (inputAssetTypeCurrentPerformanceSource =
          assetTypeCurrentPerformanceSource)
      : (inputAssetTypeCurrentPerformanceSource = {}); */
    Object.assign(this, assetTypeCurrentPerformanceSource);
  }

  /*  @PrimaryGeneratedColumn('uuid')
  id: string; */

  @PrimaryColumn()
  id: string;

  @BeforeInsert()
  //@BeforeUpdate()
  setID() {
    this.id = this.getPK();
    this.searchTerm = this.id;
  }

  @ManyToOne(
    () => AssetType,
    (assetType) => assetType.assetTypeCurrentPerformanceSources,
    { nullable: true, onDelete: 'CASCADE', onUpdate: 'CASCADE' },
  )
  assetType: AssetType;

  @Column()
  assetTypeId: string;

  @OneToMany(
    () => AssetCurrentPerformanceSource,
    (assetCurrentPerformanceSource) =>
      assetCurrentPerformanceSource.assetTypeCurrentPerformanceSource,
    {
      cascade: true,
    },
  )
  assetCurrentPerformanceSources: AssetCurrentPerformanceSource[];

  @Column()
  label: string;

  @Column({ nullable: true })
  unitId?: string;

  @ManyToOne(() => Unit, (unit) => unit.assetTypeCurrentPerformanceSources, {
    nullable: true,
  })
  unit?: Unit;

  @Column({ type: 'int', nullable: true })
  displayPriority: DisplayPriority;
  /* @Column({ default: false })
  mainChart: boolean; */

  /* @Column()
  metricsAttributeGroupId: string;

  @ManyToOne(
    () => MetricsAttributeGroup,
    (metricsAttributeGroup) =>
      metricsAttributeGroup.assetTypeCurrentPerformanceSources,
  )
  metricsAttributeGroup: MetricsAttributeGroup; */

  @Column({ nullable: true })
  @IsIn(['sum', 'avg'])
  aggregation: string;

  @Column({ default: 'last' })
  //@IsIn(['last', 'Within 20 minutes'])
  aggStrategy: string;

  /*  @Column({ nullable: true })
  chartTitle: string; */

  @Column({ nullable: true })
  displayOrder: number;

  @Column({ default: false })
  displayOnlyForAssetType: boolean;

  @Column({ default: false })
  isCapacity: boolean;

  @ManyToOne(
    () => MetricsAttribute,
    (metricsAttribute) => metricsAttribute.assetTypeCurrentPerformanceSources,
    {
      nullable: true,
    },
  )
  metricsAttribute?: MetricsAttribute;

  @Column({ nullable: true })
  metricsAttributeId?: string;

  @Column({ nullable: true })
  searchTerm?: string;

  @Column(() => AuditDateTime)
  auditDateTime: AuditDateTime;

  @Column({ default: 'System' })
  createdBy: string;

  @Column({ nullable: true })
  updatedBy?: string;

  @Column({ nullable: true })
  deletedBy?: string;

  getPK() {
    const assetTypeID = this.assetTypeId ?? this.assetType.id;
    const metricsAttributeID =
      this.metricsAttributeId ?? this.metricsAttribute?.id ?? '';
    const unitID = this.unitId //?? this.unit?.id ?? '';
    return (
      assetTypeID +
      KEY_SEPARATOR +
      this.label +
      KEY_SEPARATOR +
      metricsAttributeID +
      KEY_SEPARATOR +
      unitID
    );
  }
}
