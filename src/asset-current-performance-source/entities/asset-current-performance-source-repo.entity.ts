import _ from 'lodash';
import { AssetCurrentPerformanceSource } from './asset-current-performance-source.entity';
import { FindCurrentTelemetryDto } from 'src/current-telemetry-payload/dto/find-current-telemetry.dto';
import { MetricsDisplay } from 'src/utils/commonModels/metrics-display.entity';

export class AssetCurrentPerformanceSourceRepo {
  constructor(
    private readonly assetCurrentPerformanceSources: AssetCurrentPerformanceSource[],
  ) { }

  getACPSsByPK() {
    return _.groupBy(this.assetCurrentPerformanceSources, (acps) =>
      new AssetCurrentPerformanceSource(acps).getKey(),
    );
  }

  getACPSByPKUsingMap(): Map<string, AssetCurrentPerformanceSource> {
    const acpsMap = new Map<string, AssetCurrentPerformanceSource>();
    for (const acps of this.assetCurrentPerformanceSources) {
      const acpsObj = new AssetCurrentPerformanceSource(acps);
      acpsMap.set(acpsObj.getKey(), acpsObj);
    }
    return acpsMap;
  }

  getACPSKeys() {
    return Object.keys(this.getACPSsByPK());
  }

  getMetricsDisplaysByPK(): [Map<string, MetricsDisplay>, Map<string, string>] {
    const metricsDisplaysByPK: Map<string, MetricsDisplay> = new Map<
      string,
      MetricsDisplay
    >();
    const vDNameByVDId: Map<string, string> = new Map();
    for (const acps of this.assetCurrentPerformanceSources) {
      const acpsObj = new AssetCurrentPerformanceSource(acps);
      if (acpsObj.virtualDeviceId) {
        vDNameByVDId.set(
          acpsObj.virtualDeviceId,
          acpsObj.virtualDevice?.name ?? acpsObj.virtualDeviceId,
        );
      }

      const metricsDisplay = new MetricsDisplay({
        assetId: acpsObj.assetId,
        virtualDeviceId: acpsObj.virtualDeviceId,
        metricsAttributeId: acpsObj.metricsAttributeId,
        displayName: acpsObj.assetTypeCurrentPerformanceSource.label,
        displayPriority:
          acpsObj.assetTypeCurrentPerformanceSource.displayPriority,
        displayOrder: acpsObj.assetTypeCurrentPerformanceSource?.displayOrder,
      });
      metricsDisplaysByPK.set(acpsObj.getKey(), metricsDisplay);
    }
    return [metricsDisplaysByPK, vDNameByVDId];
  }

  getFindCTPLDTOs() {
    const findCTPLDTOs: FindCurrentTelemetryDto[] = [];
    for (const acps of this.assetCurrentPerformanceSources) {
      const findCTPLDto: FindCurrentTelemetryDto =
        new AssetCurrentPerformanceSource(acps).getFindCTPLDTO(); /* {
        assetId: acps.assetId,
        virtualDeviceId: acps.virtualDeviceId,
        metric: {
          metricsAttributeId: acps.metricsAttributeId,
        },
      } */
      findCTPLDTOs.push(findCTPLDto);
    }
    return findCTPLDTOs;
  }
}
