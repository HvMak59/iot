import { Injectable, MessageEvent } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CreateCurrTelemetryEvent, KEY_SEPARATOR } from 'src/app_config/constants';
import { winstonServerLogger } from 'src/app_config/serverWinston.config';
import _ from 'lodash';
import { Observable, ReplaySubject, merge } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { AssetCurrentPerformanceSourceService } from 'src/asset-current-performance-source/asset-current-performance-source.service';
import { AssetCurrentPerformanceSourceRepo } from 'src/asset-current-performance-source/entities/asset-current-performance-source-repo.entity';
import { CurrentTelemetryPayload } from 'src/current-telemetry-payload/entities/current-telemetry-payload.entity';
import { CurrentTelemetryPayloadsRepo } from 'src/current-telemetry-payload/entities/current-telemetry-payloads.entity';
import { IotServerService } from 'src/iot-server/iot-server.service';
import { FindVirtualDeviceDto } from 'src/virtual-device/dto/find-virtual-device.dto';
import { VirtualDevice } from 'src/virtual-device/entities/virtual-device.entity';
import { VirtualDeviceService } from 'src/virtual-device/virtual-device.service';
// import { MetricsDisplay } from 'src/utils/commonModels/metrics-display.entity';
import { getTPLV5DTO, getTryCatchErrorStr } from 'src/utils/others';
import { MetricsDisplay } from 'src/utils/commonModels/metrics-display.entity';

interface AssetTypeSseSubscription {
    csvOrgIDs: string;
    assetTypeID: string;
    stream: ReplaySubject<MessageEvent>;
}

@Injectable()
export class SseV2Service {
    private readonly logger = winstonServerLogger(SseV2Service.name);
    //private streams = new Map<string, ReplaySubject<MessageEvent>>();
    private assetStream = new Map<string, ReplaySubject<MessageEvent>>();
    private vDStream = new Map<string, ReplaySubject<MessageEvent>>();
    private mAStream = new Map<string, ReplaySubject<MessageEvent>>();
    /* private assetDeviceTypeStream = new Map<
      string,
      ReplaySubject<MessageEvent>
    >(); */
    private assetTypeStreams = new Map<string, AssetTypeSseSubscription>();

    constructor(
        private readonly aCPSService: AssetCurrentPerformanceSourceService,
        private readonly virtualDeviceService: VirtualDeviceService,
        private readonly iotService: IotServerService,
        private readonly iotServerService: IotServerService,
    ) { }

    buildKey(
        assetId: string,
        virtualDeviceId?: string,
        metricsAttributeId?: string,
    ) {
        const vDId = virtualDeviceId ?? '';
        const mAId = metricsAttributeId ?? '';

        return `${assetId}${KEY_SEPARATOR}${vDId}${KEY_SEPARATOR}${mAId}`;
    }

    async subscribeAsset(assetId: string): Promise<Observable<MessageEvent>> {
        /* const key = virtualDeviceId
          ? this.buildKey(assetId, virtualDeviceId)
          : this.buildKey(assetId); */
        const fnName = this.subscribeAsset.name;
        const key = this.buildKey(assetId);
        this.logger.debug(`${fnName} : subscribeAsset ${key}`);
        let stream = this.assetStream.get(key);
        if (!stream) {
            stream = new ReplaySubject<MessageEvent>(1);
            this.assetStream.set(key, stream);

            await this.handleTelemetryInserted2([
                { assetId } as CurrentTelemetryPayload,
            ]);
        }

        this.logger.info(`${fnName} : Client subscribed for asset : ${key}`);

        return stream.pipe(
            finalize(() => {
                this.logger.info(`Client disconnected for asset : ${assetId}`);
                if (!stream!.observed) {
                    this.assetStream.delete(key);
                    this.logger.info(`Removed stream for asset: ${assetId}`);
                }
            }),
        );
    }

    async subscribeVD(
        assetId: string,
        virtualDeviceId: string,
    ): Promise<Observable<MessageEvent>> {
        /* const key = virtualDeviceId
          ? this.buildKey(assetId, virtualDeviceId)
          : this.buildKey(assetId); */
        const fnName = this.subscribeVD.name;
        const key = this.buildKey(assetId, virtualDeviceId);
        this.logger.debug(`${fnName} : subscribeVD ${key}`);

        let stream = this.vDStream.get(key);
        if (!stream) {
            stream = new ReplaySubject<MessageEvent>(1);
            this.vDStream.set(key, stream);

            await this.handleTelemetryInserted2([
                { assetId, virtualDeviceId } as CurrentTelemetryPayload,
            ]);
        }

        this.logger.debug(
            `${fnName} : Client subscribed for virtual device: ${key}`,
        );

        return stream.pipe(
            finalize(() => {
                this.logger.debug(`Client disconnected for virtual device: ${key}`);
                if (!stream!.observed) {
                    this.vDStream.delete(key);
                    this.logger.debug(`Removed stream for virtual device: ${key}`);
                }
            }),
        );
    }


    @OnEvent(CreateCurrTelemetryEvent)
    async handleTelemetryInserted2(payloads: CurrentTelemetryPayload[]) {
        const fnName = this.handleTelemetryInserted2.name;

        if (_.isEmpty(payloads)) {
            this.logger.error(`${fnName} : Empty payloads`);
            return;
        }
        let incomingAssetId: string = '';
        let incomingVirtualDeviceId: string | undefined;
        const findVirtualDeviceDTOsByAssetIDAndVDId: Map<
            string,
            FindVirtualDeviceDto
        > = new Map<string, FindVirtualDeviceDto>();
        //const findVirtualDeviceDTOs: FindVirtualDeviceDto[] = [];
        const payloadsByAssetId: Map<string, CurrentTelemetryPayload[]> = new Map<
            string,
            CurrentTelemetryPayload[]
        >();
        let payloadsByVDId: Map<string, CurrentTelemetryPayload[]> = new Map<
            string,
            CurrentTelemetryPayload[]
        >();
        const payloadsByMAId: Map<string, CurrentTelemetryPayload[]> = new Map<
            string,
            CurrentTelemetryPayload[]
        >();
        this.logger.debug(`${fnName} : ${Object.keys(payloads[0]).length} keys`);
        switch (Object.keys(payloads[0]).length) {
            case 1:
                incomingAssetId = payloads[0].assetId!;
                const assetKey = this.buildKey(incomingAssetId);
                this.logger.debug(`${fnName} : assetKey is : ${assetKey}`);
                this.logger.debug(
                    `${fnName} : First payload for asset ${payloads[0].assetId}`,
                );
                const assetMsg = {
                    data: await this.iotService.getDatedAssetCurrentPerformanceTelemetryV2(
                        incomingAssetId,
                        new Date().valueOf(),
                    ),
                };
                if (assetMsg.data.length > 0) {
                    const stream = this.assetStream.get(assetKey);
                    stream ? stream?.next(assetMsg) : null;
                    //this.publish(incomingAssetId, assetMsg);
                } else {
                    this.logger.debug(
                        `${fnName} : No CTPL messages found for asset ${incomingAssetId}, skipping`,
                    );
                }
                break;
            case 2:
                incomingAssetId = payloads[0].assetId!;
                incomingVirtualDeviceId = payloads[0].virtualDeviceId;
                const vDKey = this.buildKey(incomingAssetId, incomingVirtualDeviceId);
                this.logger.debug(`${fnName} : vDKey is : ${vDKey}`);
                if (incomingAssetId && incomingVirtualDeviceId) {
                    const findVirtualDeviceDTO: FindVirtualDeviceDto = {
                        assetId: incomingAssetId,
                        id: incomingVirtualDeviceId,
                    };
                    //findVirtualDeviceDTOs.push(findVirtualDeviceDTO);
                    findVirtualDeviceDTOsByAssetIDAndVDId.set(
                        vDKey,
                        findVirtualDeviceDTO,
                    );
                    this.logger.debug(
                        `${fnName} : First payload for virtualDevice ${incomingVirtualDeviceId}`,
                    );
                    const vDMsg = {
                        data: await this.iotService.getDatedDeviceCurrentPerformanceTelemetry(
                            incomingAssetId,
                            incomingVirtualDeviceId,
                            new Date().valueOf(),
                        ),
                    };
                    const stream = this.vDStream.get(vDKey);
                    stream ? stream?.next(vDMsg) : null;
                    /* this.publish(
                      incomingAssetId,
                      {
                        data: vDMsg,
                      },
                      incomingVirtualDeviceId,
                    ); */
                }
                break;
            default:
                this.logger.debug(
                    `${fnName} : Recurrent publish for ${payloads.length} payloads`,
                );
                for (const payload of payloads) {
                    const assetId = payload.assetId;
                    const virtualDeviceId = payload.virtualDeviceId;
                    const metricsAttributeId = payload.metric.metricsAttributeId;
                    if (this.assetStream.size > 0) {
                        const assetKey = this.buildKey(assetId!);
                        this.logger.debug(
                            `${fnName} : assetKey from payloads is : ${assetKey}`,
                        );
                        if (this.assetStream.has(assetKey!)) {
                            this.logger.debug(
                                `${fnName} : Subscription for asset ${assetId} is available`,
                            );
                            if (payloadsByAssetId.has(assetId!)) {
                                payloadsByAssetId.get(assetId!)?.push(payload);
                            } else {
                                payloadsByAssetId.set(assetId!, [payload]);
                            }
                            this.logger.debug(
                                `${fnName} : payloadsByAssetId size ${payloadsByAssetId.get(assetId!)?.length}`,
                            );
                        } else {
                            this.logger.debug(
                                `${fnName} : Subscription for asset ${assetId} is not available`,
                            );
                        }
                    } else {
                        this.logger.info(`${fnName} : No assets have subscriptions`);
                    }

                    /* const payloadVDObj = new VirtualDevice({
                      assetId: payload.assetId,
                      id: payload.virtualDeviceId,
                    });
                    const payloadAssetIDAndVDId = payloadVDObj.assetIDAndVDID; */
                    if (this.vDStream.size > 0) {
                        const vDKey = this.buildKey(assetId!, virtualDeviceId);
                        this.logger.debug(`${fnName} : vDKey from payloads is : ${vDKey}`);
                        if (this.vDStream.has(vDKey)) {
                            this.logger.debug(
                                `${fnName} : Subscription for asset ${assetId} and virtualDevice ${virtualDeviceId} is available`,
                            );

                            if (findVirtualDeviceDTOsByAssetIDAndVDId.has(vDKey)) {
                                this.logger.debug(
                                    `${fnName} : This assetId ${assetId} and virtualDevice ${virtualDeviceId} is already available for processing`,
                                );
                            } else {
                                this.logger.debug(
                                    `${fnName} : Adding assetId ${assetId} and virtualDevice ${virtualDeviceId} to findVirtualDeviceDTOsByAssetIDAndVDIdas it is not available`,
                                );
                                const findVirtualDeviceDTO: FindVirtualDeviceDto = {
                                    assetId: payload.assetId,
                                    id: payload.virtualDeviceId,
                                };
                                //findVirtualDeviceDTOs.push(findVirtualDeviceDTO);
                                findVirtualDeviceDTOsByAssetIDAndVDId.set(
                                    vDKey,
                                    findVirtualDeviceDTO,
                                );
                            }
                            if (payloadsByVDId.has(vDKey)) {
                                payloadsByVDId.get(vDKey)?.push(payload);
                            } else {
                                payloadsByVDId.set(vDKey, [payload]);
                            }
                        } else {
                            this.logger.debug(
                                `${fnName} : Subscription for asset ${assetId} and virtualDevice ${virtualDeviceId} is not available`,
                            );
                        }
                    } else {
                        this.logger.debug(
                            `${fnName} : No virtual devices have subscriptions`,
                        );
                    }

                    if (this.mAStream.size > 0) {
                        const mAKey = this.buildKey(
                            assetId!,
                            virtualDeviceId,
                            metricsAttributeId,
                        );
                        this.logger.debug(`${fnName} : mAKey from payloads is : ${mAKey}`);
                        if (this.mAStream.has(mAKey)) {
                            this.logger.debug(
                                `${fnName} : Subscription for asset ${assetId} and virtualDevice ${virtualDeviceId} and metricsAttribute ${metricsAttributeId} is available`,
                            );
                            const vDKey = this.buildKey(assetId!, virtualDeviceId);
                            if (findVirtualDeviceDTOsByAssetIDAndVDId.has(vDKey)) {
                                this.logger.debug(
                                    `${fnName} : This assetId ${assetId} and virtualDevice ${virtualDeviceId} is already available for processing`,
                                );
                            } else {
                                this.logger.debug(
                                    `${fnName} : Adding assetId ${assetId} and virtualDevice ${virtualDeviceId} as it is not available`,
                                );
                                const findVirtualDeviceDTO: FindVirtualDeviceDto = {
                                    assetId: payload.assetId,
                                    id: payload.virtualDeviceId,
                                };
                                //findVirtualDeviceDTOs.push(findVirtualDeviceDTO);
                                findVirtualDeviceDTOsByAssetIDAndVDId.set(
                                    vDKey,
                                    findVirtualDeviceDTO,
                                );
                            }
                            if (payloadsByMAId.has(mAKey)) {
                                payloadsByMAId.get(mAKey)?.push(payload);
                            } else {
                                payloadsByMAId.set(mAKey, [payload]);
                            }
                            this.logger.debug(
                                `${fnName} : cTPLsByMAId size ${payloadsByMAId.get(mAKey ?? '')?.length}`,
                            );
                        } else {
                            this.logger.debug(
                                `${fnName} : Subscription for asset ${assetId} and virtualDevice ${virtualDeviceId} and metricsAttribute ${metricsAttributeId} is not available`,
                            );
                        }
                    } else {
                        this.logger.info(
                            `${fnName} : No metrics attributes have subscriptions`,
                        );
                    }
                }
                break;
        }

        /* Start - Processing at asset level */
        // for (const [assetId, cTPLs] of payloadsByAssetId.entries()) {
        //     if (_.isEmpty(cTPLs)) {
        //         this.logger.debug(
        //             `${fnName} : No CTPLs found for asset ${assetId}, skipping`,
        //         );
        //         continue;
        //     } else {
        //         this.logger.debug(
        //             `${fnName} : Found ${cTPLs.length} CTPLs for asset ${assetId}`,
        //         );
        //         const aCPSs = await this.aCPSService.findByAssetID(assetId!);

        //         const [metricsDisplaysByPK, vDNameByVDId] =
        //             new AssetCurrentPerformanceSourceRepo(aCPSs).getMetricsDisplaysByPK();
        //         this.logger.debug(
        //             `${fnName} : Found ${metricsDisplaysByPK.size} metrics displays for asset ${assetId}`,
        //         );
        //         this.logger.debug(
        //             `${fnName} : Found ${vDNameByVDId.size} virtual devices for asset ${assetId}`,
        //         );
        //         const assetMsg = {
        //             data: new CurrentTelemetryPayloadsRepo(cTPLs).getCTPLDTOV5(
        //                 metricsDisplaysByPK,
        //                 vDNameByVDId,
        //             ),
        //         };
        //         /* const assetMsg = {
        //           data: getTPLV5DTO(
        //             cTPLs,
        //             CurrentTelemetryPayload,
        //             metricsDisplaysByPK,
        //             vDNameByVDId,
        //           ),
        //         }; */
        //         if (assetMsg.data.length > 0) {
        //             this.logger.debug(
        //                 `${fnName} : Publishing ${assetMsg.data.length} CTPLs for asset ${assetId}`,
        //             );
        //             const stream = this.assetStream.get(this.buildKey(assetId!));
        //             stream ? stream?.next(assetMsg) : null;
        //             //this.publish(assetId, assetMsg);
        //         } else {
        //             this.logger.debug(
        //                 `${fnName} : No CTPL messages found for asset ${assetId}, skipping`,
        //             );
        //         }
        //     }
        // }
        /* End - Processing at asset level */



        const a = "this is for both slave 1 and 2 data combined"
        for (const [assetId] of payloadsByAssetId.entries()) {
            try {
                const data = await this.iotService.getDatedAssetCurrentPerformanceTelemetryV2(
                    assetId,
                    Date.now(),
                );
                this.logger.debug(`${fnName} : snapshot DTOs for ${assetId}: ${data.length}`);

                if (data.length > 0) {
                    const stream = this.assetStream.get(this.buildKey(assetId));
                    this.logger.debug(`${fnName} : stream found: ${!!stream}, observed: ${stream?.observed}`);
                    stream?.next({ data });
                }
            } catch (err) {
                this.logger.error(`${fnName} : snapshot failed ${assetId} : ${getTryCatchErrorStr(err)}`);
            }
        }


        let deviceTypeByVDs = new Map<string, string>();
        let metricsDisplaysByDeviceType: Map<
            string,
            Map<string, MetricsDisplay>
        > = new Map();
        let vDNameByVDId = new Map<string, string>();
        const findVirtualDeviceDTOs = [
            ...findVirtualDeviceDTOsByAssetIDAndVDId.values(),
        ];
        this.logger.debug(
            `${fnName} : findVirtualDeviceDTOs ${findVirtualDeviceDTOs.length} virtual devices`,
        );
        const result = await this.virtualDeviceService.metricsDisplays(
            findVirtualDeviceDTOs,
        );
        deviceTypeByVDs = result[0];
        metricsDisplaysByDeviceType = result[1];
        vDNameByVDId = result[2];
        /* Start - Processing at virtual device level */
        if (_.isEmpty(payloadsByVDId)) {
            this.logger.debug(
                `${fnName} : No virtual device IDs subscribed. skipping`,
            );
        } else {
            /* const [deviceTypeByVDs, metricsDisplaysByDeviceType] =
              await this.virtualDeviceService.metricsDisplays(findVirtualDeviceDTOs); */
            for (const [payloadAssetIDAndVDId, cTPLs] of payloadsByVDId.entries()) {
                if (_.isEmpty(cTPLs)) {
                    this.logger.debug(
                        `${fnName} : No CTPLs found for virtual device ${payloadAssetIDAndVDId}, skipping`,
                    );
                    continue;
                } else {
                    this.logger.debug(
                        `${fnName} : Found ${cTPLs.length} CTPLs for virtual device ${payloadAssetIDAndVDId}`,
                    );

                    const assetId = cTPLs[0].assetId;
                    const virtualDeviceId = cTPLs[0].virtualDeviceId;
                    const vDObj = new VirtualDevice({
                        assetId: assetId,
                        id: virtualDeviceId,
                        // name: vDNameByVDId.get(virtualDeviceId ?? ''),
                    });
                    const deviceTypeID = deviceTypeByVDs.get(vDObj.assetIDAndVDID);
                    if (_.isNil(deviceTypeID)) {
                        this.logger.debug(
                            `${fnName} : No device type found for ${vDObj.assetIDAndVDID}, skipping`,
                        );
                        continue;
                    }
                    const metricsDisplaysByPK =
                        metricsDisplaysByDeviceType.get(deviceTypeID);
                    if (_.isEmpty(metricsDisplaysByPK)) {
                        this.logger.debug(
                            `${fnName} : No device type metrics attributes found for Device type ${deviceTypeID}, skipping`,
                        );
                        continue;
                    }

                    this.logger.debug(
                        `${fnName} : Publishing ${cTPLs.length} CTPLs for virtual device ${payloadAssetIDAndVDId}`,
                    );
                    const vDMsg = {
                        data: new CurrentTelemetryPayloadsRepo(cTPLs).getCTPLDTOV5(
                            metricsDisplaysByPK!,
                            vDNameByVDId,
                        ),
                    };
                    /*const vDMsg = {
                      data: getTPLV5DTO(
                        cTPLs,
                        CurrentTelemetryPayload,
                        metricsDisplaysByPK!,
                      ),
                    };*/
                    if (vDMsg.data.length > 0) {
                        const stream = this.vDStream.get(
                            this.buildKey(assetId!, virtualDeviceId),
                        );
                        stream ? stream?.next(vDMsg) : null;
                        //this.publish(payloadAssetIDAndVDId, vDMsg);
                    }
                }
            }
        }
        /* End - Processing at virtual device level */
        if (_.isEmpty(payloadsByMAId)) {
            this.logger.debug(
                `${fnName} : No MA IDs subscribed. skipping`,
                payloadsByMAId,
            );
        } else {
            for (const [
                payloadAssetIDAndVDIdAndMAId,
                cTPLs,
            ] of payloadsByMAId.entries()) {
                if (_.isEmpty(cTPLs)) {
                    this.logger.debug(
                        `${fnName} : No CTPLs found for metrics attribute ${payloadAssetIDAndVDIdAndMAId}, skipping`,
                    );
                    continue;
                } else {
                    this.logger.debug(
                        `${fnName} : Found ${cTPLs.length} CTPLs for metrics attribute ${payloadAssetIDAndVDIdAndMAId}`,
                    );
                    /* const vDKey = this.buildKey(
                      cTPLs[0].assetId,
                      cTPLs[0].virtualDeviceId,
                    ); */
                    const vDObj = new VirtualDevice({
                        assetId: cTPLs[0].assetId,
                        id: cTPLs[0].virtualDeviceId,
                    });
                    const deviceTypeId = deviceTypeByVDs.get(vDObj.assetIDAndVDID);
                    if (_.isNil(deviceTypeId)) {
                        this.logger.debug(
                            `${fnName} : No device type found for assetId ${cTPLs[0].assetId} and virtual device ${cTPLs[0].virtualDeviceId}, skipping`,
                        );
                        continue;
                    }
                    const metricsDisplaysByPK =
                        metricsDisplaysByDeviceType.get(deviceTypeId);
                    if (_.isEmpty(metricsDisplaysByPK)) {
                        this.logger.debug(
                            `${fnName} : No device type metrics attributes found for Device type ${deviceTypeId}, skipping`,
                        );
                        continue;
                    }
                    const mAMsg = {
                        data: new CurrentTelemetryPayloadsRepo(cTPLs).getCTPLDTOV5(
                            metricsDisplaysByPK!,
                            vDNameByVDId,
                        ),
                    };
                    /*const mAMsg = {
                      data: getTPLV5DTO(
                        cTPLs,
                        CurrentTelemetryPayload,
                        metricsDisplaysByPK!,
                      ),
                    };*/
                    this.logger.debug(
                        `${fnName} : Publishing ${mAMsg.data.length} CTPLs for metrics attribute ${payloadAssetIDAndVDIdAndMAId}`,
                    );
                    const key = this.buildKey(
                        cTPLs[0].assetId!,
                        cTPLs[0].virtualDeviceId,
                        cTPLs[0].metric.metricsAttributeId,
                    );
                    this.logger.debug(`${fnName} : mAKey from payloads is : ${key}`);
                    const stream = this.mAStream.get(key);
                    if (_.isNil(stream)) {
                        this.logger.debug(
                            `${fnName} : No stream found for asset ${cTPLs[0].assetId}, virtual device ${cTPLs[0].virtualDeviceId} and metrics attribute ${cTPLs[0].metric.metricsAttributeId}, skipping`,
                        );
                    } else {
                        this.logger.debug(`${fnName} : Found stream for mAKey : ${key}`);
                    }
                    stream ? stream?.next(mAMsg) : null;
                    //this.publish(payloadAssetIDAndVDIdAndMAId!, { data: cTPLs });
                }
            }
        }
    }


    private buildAssetTypeKey(csvOrgIDs: string, assetTypeID: string) {
        // return `${csvOrgIDs}:${assetTypeID}`;
        return csvOrgIDs + KEY_SEPARATOR + assetTypeID;
    }

    async subscribeAssetType(csvOrgIDs: string, assetTypeID: string): Promise<Observable<MessageEvent>> {
        const trimmedOrgIDs = csvOrgIDs.split(',').map(id => id.trim()).filter(Boolean).sort().join(',');
        const trimmedAssetTypeID = assetTypeID.trim();

        if (!trimmedOrgIDs || !trimmedAssetTypeID) {
            throw new Error('Organization IDs and Asset Type ID are required');
        }

        const key = this.buildAssetTypeKey(trimmedOrgIDs, trimmedAssetTypeID);

        let sub = this.assetTypeStreams.get(key);

        if (!sub) {
            sub = {
                csvOrgIDs: trimmedOrgIDs,
                assetTypeID: trimmedAssetTypeID,
                stream: new ReplaySubject<MessageEvent>(1),
            };
            this.assetTypeStreams.set(key, sub);

            await this.handleAssetTypeTelemetry(key);
        }

        this.logger.debug(`Asset Type client subscribed: ${key}`);

        return sub.stream.pipe(
            finalize(() => {
                this.logger.debug(`Asset Type client disconnected: ${key}`);
                if (!sub!.stream.observed) {
                    this.assetTypeStreams.delete(key);
                    this.logger.debug(`Removed Asset Type stream: ${key}`);
                }
            }),
        );
    }

    async handleAssetTypeTelemetryCron() {
        const fnName = this.handleAssetTypeTelemetryCron.name;
        const keys = Array.from(this.assetTypeStreams.keys());

        if (_.isEmpty(keys)) {
            this.logger.debug(`${fnName} : No active Asset Type SSE streams`);
            return;
        }

        this.logger.debug(`${fnName} : Processing ${keys.length} Asset Type streams`);

        for (const key of keys) {
            this.handleAssetTypeTelemetry(key);
        }
    }


    private async handleAssetTypeTelemetry(key: string) {
        const fnName = this.handleAssetTypeTelemetry.name;

        const sub = this.assetTypeStreams.get(key);
        if (!sub) {
            this.logger.debug(`${fnName} : No Asset Type stream found for ${key}`);
            return;
        }
        // 
        try {
            const data = await this.iotServerService.getAssetTypeCurrentPerformanceTelemetry(
                sub.csvOrgIDs,
                sub.assetTypeID,
            );
            sub.stream.next({ data } as MessageEvent);
            this.logger.debug(`${fnName} : Published Asset Type telemetry for ${key}`);
        } catch (error) {
            this.logger.error(
                `${fnName} : Error publishing Asset Type telemetry for ${key} : ${getTryCatchErrorStr(error)}`,
            );
        }
    }
}
