import {
    Entity,
    Column,
    OneToMany,
    BeforeInsert,
    BeforeUpdate,
    PrimaryColumn,
    DeleteDateColumn,
} from 'typeorm';
import { KEY_SEPARATOR } from '../../app_config/constants';
import { Validate } from 'class-validator';
// import { NoCommaValidator } from 'src/validation/no-comma.validator';
import { Asset } from 'src/asset/entities/asset.entity';
import { AssetTypeCurrentPerformanceSource } from 'src/asset-type-current-performance-source/entities/asset-type-current-performance-source.entity';

@Entity()
export class AssetType {
    constructor(assetType: AssetType) {
        let assetTypeObj;
        assetType ? (assetTypeObj = assetType) : (assetTypeObj = {});
        Object.assign(this, assetTypeObj);
    }

    @PrimaryColumn()
    //   @Validate(NoCommaValidator)
    id: string;

    @Column({ unique: true })
    name: string;

    @OneToMany(() => Asset, (asset) => asset.assetType, {
        cascade: ['update'],
        onDelete: 'SET NULL',
        nullable: true,
    })
    assets: Asset[];

    /*  @OneToMany(
      () => MetricsAttributeGroup,
      (metricsAttributeGroup) => metricsAttributeGroup.assetType,
      {
        cascade: ['update'],
        onDelete: 'SET NULL',
      },
    )
    metricsAttributeGroups: MetricsAttributeGroup[]; */

    @OneToMany(
        () => AssetTypeCurrentPerformanceSource,
        (assetTypeCurrentPerformanceSource) =>
            assetTypeCurrentPerformanceSource.assetType,
        {
            cascade: ['update'],
            onDelete: 'SET NULL',
            nullable: true,
        },
    )
    assetTypeCurrentPerformanceSources: AssetTypeCurrentPerformanceSource[];

    // @Column(() => AuditDateTime)
    // auditDateTime: AuditDateTime;

    @Column({ default: 'System' })
    createdBy: string;

    @Column({ nullable: true })
    updatedBy?: string;

    @Column({ nullable: true })
    deletedBy?: string;

    //Added by Hiten 
    @Column({ nullable: true })
    searchTerm: string

    @BeforeInsert()
    @BeforeUpdate()
    setSearchTerm() {
        this.searchTerm = this.id + KEY_SEPARATOR + this.name
    }

    /* @CreateDateColumn()
      createdAt: number
   
      @UpdateDateColumn()
      updatedAt: number */

    @DeleteDateColumn()
    deletedAt: number
}
