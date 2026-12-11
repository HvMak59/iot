// import { KEY_SEPARATOR } from 'app_config/constants';
import { KEY_SEPARATOR } from 'src/app_config/constants';
import { AssetCurrentPerformanceSource } from 'src/asset-current-performance-source/entities/asset-current-performance-source.entity';
import { DeviceTypeMetricsAttribute } from 'src/device-type-metrics-attribute/entities/device-type-metrics-attribute.entity';

export class MetricsDisplay {
    assetId: string;
    virtualDeviceId?: string;
    metricsAttributeId: string;
    displayName?: string;
    displayPriority?: number;
    displayOrder: number;

    constructor(metricsDisplayOrder: Partial<MetricsDisplay>) {
        Object.assign(this, metricsDisplayOrder);
    }

    getPK(): string {
        return `${this.assetId}${KEY_SEPARATOR}${this.virtualDeviceId ?? ''}${KEY_SEPARATOR}${this.metricsAttributeId}`;
    }

    static fromACPS(
        acps: Partial<AssetCurrentPerformanceSource>,
    ): MetricsDisplay {
        return new MetricsDisplay({
            assetId: acps.assetId!,
            virtualDeviceId: acps.virtualDeviceId,
            metricsAttributeId: acps.metricsAttributeId!,
            displayName:
                acps.assetTypeCurrentPerformanceSource?.label ??
                acps.metricsAttributeId,
            displayPriority:
                acps.assetTypeCurrentPerformanceSource?.displayPriority ?? 0,
            displayOrder: acps.assetTypeCurrentPerformanceSource?.displayOrder ?? 0,
        });
    }

    static fromDTMA(
        assetId: string,
        virtualDeviceId: string | undefined,
        dtma: DeviceTypeMetricsAttribute,
    ): MetricsDisplay {
        return new MetricsDisplay({
            assetId: assetId,
            virtualDeviceId: virtualDeviceId,
            metricsAttributeId: dtma.metricsAttributeId,
            displayOrder: dtma.displayOrder,
            displayName: dtma.metricsAttribute.description,
        });
    }
}
