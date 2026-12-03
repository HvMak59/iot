import { AuditDateTime } from '../../audit_attribute/entities/audit_date_time.entity';
import { DeviceModel } from '../../device-model/entities/device-model.entity';
import { MetricsAttribute } from '../../metrics-attribute/entities/metrics-attribute.entity';
// import { Unit } from 'src/unit/entities/unit.entity';
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  ManyToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { KEY_SEPARATOR } from 'src/app_config/constants';
import { Unit } from 'src/unit/entities/unit.entity';

@Unique(['deviceModelId', 'metricsAttributeId'])
@Entity()
export class DeviceModelAttribute {
  // @PrimaryColumn()
  // id: string;

  @PrimaryGeneratedColumn('uuid')
  id: string;

  // @BeforeInsert()
  // setID() {
  //   this.id = this.getKey();
  // }

  @Column()
  unitId: string;

  @ManyToOne(() => Unit, (unit) => unit.deviceModelAttributes)
  unit: Unit;

  @Column()
  deviceModelId: string;

  @ManyToOne(
    () => DeviceModel,
    (deviceModel) => deviceModel.deviceModelAttributes,
  )
  deviceModel: DeviceModel;

  @Column()
  metricsAttributeId: string;

  @Column({ default: 1 })
  defaultMultiplier: number;

  @ManyToOne(
    () => MetricsAttribute,
    (metricsAttribute) => metricsAttribute.deviceModelAttributes,
  )
  metricsAttribute: MetricsAttribute;

  @Column({ nullable: true })
  searchTerm: string;

  @BeforeInsert()
  @BeforeUpdate()
  setSearchTerm() {
    this.searchTerm = this.getKey();
  }

  @Column(() => AuditDateTime)
  auditDateTime: AuditDateTime;

  @Column({ default: 'System' })
  createdBy: string;

  @Column({ nullable: true })
  updatedBy?: string;

  @Column({ nullable: true })
  deletedBy?: string;

  getKey() {
    const deviceModelId = this.deviceModelId ?? this.deviceModel.id;
    const metricsAttributeId =
      this.metricsAttributeId ?? this.metricsAttribute.id;
    return deviceModelId + KEY_SEPARATOR + metricsAttributeId;
  }
}
