// // import { Injectable, OnModuleDestroy } from '@nestjs/common';
// // import {
// //     Subject,
// //     filter,
// //     map,
// //     mergeMap,
// //     from,
// //     EMPTY,
// //     concat,
// //     Observable,
// //     finalize,
// // } from 'rxjs';
// // import { CurrentTelemetryPayload } from 'src/current-telemetry-payload/entities/current-telemetry-payload.entity';
// // import { TelemetryPayloadService } from 'src/telemetry-payload/telemetry-payload.service';
// // import { TelemetryDevice } from 'src/telemetry-payload/dto/telemetry-device.dto';
// // import { getMetricDTO } from 'src/utils/others';
// // import { FindTelemetryPayloadForAPeriod } from 'src/telemetry-payload/dto/find-telemetry-payload-for-a-period.dto';
// // import { TelemetryPayload } from 'src/telemetry-payload/entities/telemetry-payload.entity';
// // import { KEY_SEPARATOR } from 'src/app_config/constants';
// // import { winstonServerLogger } from 'src/app_config/serverWinston.config';


// // @Injectable()
// // export class SseService {

// //     private readonly logger = winstonServerLogger(SseService.name);
// //     private readonly streams = new Map<string, Subject<any>>();

// //     constructor(
// //         private readonly telemetryPayloadService: TelemetryPayloadService,
// //     ) { }

// //     async subscribe(
// //         virtualDeviceId: string,
// //         metricsAttributeId: string,
// //         startTime?: number,
// //         endTime?: number,
// //     ) {
// //         const key = virtualDeviceId + KEY_SEPARATOR + metricsAttributeId;
// //         let stream = this.streams.get(key);

// //         if (!stream) {
// //             stream = new Subject<any>();
// //             this.streams.set(key, stream);
// //         }

// //         const liveStream = new Observable(subscriber => {
// //             const subscription = stream.subscribe(subscriber);
// //             console.log('Subscribed');


// //             return () => {
// //                 subscription.unsubscribe();
// //                 console.log('Cleanup executed');

// //                 // Remove stream if nobody is subscribed anymore
// //                 if (stream.observed === false) {
// //                     this.streams.delete(key);
// //                     console.log(`Removed stream: ${key}`);
// //                 }
// //             };
// //         });

// //         if (startTime !== undefined && endTime !== undefined) {

// //             // const data = await this.fetchHistory(
// //             //     virtualDeviceId,
// //             //     metricsAttributeId,
// //             //     startTime,
// //             //     endTime,
// //             // );

// //             // if (data.length == 0) {
// //             //     return liveStream;
// //             // }

// //             // const history = from([
// //             //     this.toSseEvent(
// //             //         'HISTORY',
// //             //         metricsAttributeId,
// //             //         data,
// //             //     ),
// //             // ]);

// //             const history = from(
// //                 this.fetchHistory(
// //                     virtualDeviceId,
// //                     metricsAttributeId,
// //                     startTime,
// //                     endTime,
// //                 ),
// //             ).pipe(
// //                 filter(data => data.length > 0),
// //                 map(data =>
// //                     this.toSseEvent(
// //                         'HISTORY',
// //                         metricsAttributeId,
// //                         data,
// //                     ),
// //                 ),
// //             );

// //             return concat(history, liveStream);
// //         }

// //         return liveStream;
// //     }

// //     publish(
// //         virtualDeviceId: string,
// //         payloads: CurrentTelemetryPayload[],
// //     ) {

// //         const groupedByMetric = new Map<string, CurrentTelemetryPayload[]>();

// //         for (const payload of payloads) {

// //             const metricsAttributeId = payload.metric?.metricsAttributeId;

// //             if (!metricsAttributeId) {
// //                 this.logger.error('No metric found');
// //                 continue;
// //             }

// //             // if (!groupedByMetric.has(metricId)) {
// //             //     groupedByMetric.set(metricId, []);
// //             // }

// //             // groupedByMetric.get(metricId)!.push(payload);

// //             const group = groupedByMetric.get(metricsAttributeId);

// //             if (group) {
// //                 group.push(payload);
// //             } else {
// //                 groupedByMetric.set(metricsAttributeId, [payload]);
// //             }
// //         }

// //         for (const [metricsAttributeId, metricPayloads] of groupedByMetric.entries()) {

// //             const key = virtualDeviceId + KEY_SEPARATOR + metricsAttributeId;
// //             const stream = this.streams.get(key);

// //             if (!stream) {
// //                 continue;
// //             }

// //             stream.next(
// //                 this.toSseEvent(
// //                     'LIVE',
// //                     metricsAttributeId,
// //                     metricPayloads,
// //                 ),
// //             );
// //         }
// //     }

// //     private toSseEvent(
// //         type: 'LIVE' | 'HISTORY',
// //         metricsAttributeId: string,
// //         payloads: TelemetryPayload[] | CurrentTelemetryPayload[],
// //     ) {
// //         const first = payloads[0];

// //         const data = {
// //             type,
// //             data: {
// //                 telemetryDevice: TelemetryDevice.createFromTelemetry(first),
// //                 metrics: payloads.map(p => getMetricDTO(p.metric)),
// //                 telemetryDisplayProperty: {
// //                     metricsAttributeId,
// //                     frequency: first.metric.frequency,
// //                     displayName: metricsAttributeId,
// //                     unit: first.metric.unit,
// //                 },
// //             },
// //         };
// //         return data;
// //     }

// //     private async fetchHistory(
// //         virtualDeviceId: string,
// //         metricsAttributeId: string,
// //         startTime: number,
// //         endTime: number,
// //     ) {
// //         const dto = new FindTelemetryPayloadForAPeriod({
// //             virtualDeviceId,
// //             metricsAttributeId,
// //             startTime,
// //             endTime,
// //         });

// //         return await this.telemetryPayloadService.findForATimePeriod(dto);
// //     }
// // }



// import { BadRequestException, Injectable, MessageEvent } from '@nestjs/common';
// import { OnEvent } from '@nestjs/event-emitter';
// import { Cron } from '@nestjs/schedule';
// import _ from 'lodash';
// import { Subject, Observable, ReplaySubject, defer } from 'rxjs';
// import { finalize, startWith } from 'rxjs/operators';
// import { KEY_SEPARATOR } from 'src/app_config/constants';
// import { winstonServerLogger } from 'src/app_config/serverWinston.config';
// import { AssetCurrentPerformanceSourceService } from 'src/asset-current-performance-source/asset-current-performance-source.service';
// import { AssetCurrentPerformanceSourceRepo } from 'src/asset-current-performance-source/entities/asset-current-performance-source-repo.entity';
// import { AssetCurrentPerformanceSource } from 'src/asset-current-performance-source/entities/asset-current-performance-source.entity';
// import { CurrentTelemetryPayloadService } from 'src/current-telemetry-payload/current-telemetry-payload.service';
// import { CurrentTelemetryPayload } from 'src/current-telemetry-payload/entities/current-telemetry-payload.entity';
// import { DeviceTypeMetricsAttributeService } from 'src/device-type-metrics-attribute/device-type-metrics-attribute.service';
// import { DeviceTypeMetricsAttribute } from 'src/device-type-metrics-attribute/entities/device-type-metrics-attribute.entity';
// import { TelemetryDevice } from 'src/iot-server/dto/telemetry-device.dto';
// import { IotServerService } from 'src/iot-server/iot-server.service';
// import { FindTelemetryPayloadForAPeriod } from 'src/telemetry-payload/dto/find-telemetry-payload-for-a-period.dto';
// import { TelemetryPayloadService } from 'src/telemetry-payload/telemetry-payload.service';
// import { getMetricDTO, getTPLV3DTO, getTryCatchErrorStr } from 'src/utils/others';

// // interface AssetTypeSseSubscription {
// //     key: string;
// //     csvOrgIDs: string;
// //     assetTypeID: string;
// //     stream: ReplaySubject<MessageEvent>;
// //     subscriberCount: number;
// //     refreshPromise?: Promise<void>;
// // }


// interface AssetTypeSseSubscription {
//     csvOrgIDs: string;
//     assetTypeID: string;
//     stream: ReplaySubject<MessageEvent>;
// }

// @Injectable()
// export class SseService {

//     private readonly logger = winstonServerLogger(SseService.name);
//     // private readonly streams = new Map<string, Subject<MessageEvent>>();
//     private streams = new Map<string, ReplaySubject<MessageEvent>>();
//     private rtuStreams = new Map<string, ReplaySubject<MessageEvent>>();
//     // private assetTypeStreams = new Map<string, ReplaySubject<MessageEvent>>();
//     // private readonly assetTypeStreams = new Map<string, AssetTypeSseSubscription>();

//     // private assetTypeStreams = new Map<string, ReplaySubject<MessageEvent>>();
//     // private assetTypeStreamSubscriptions = new Map<
//     //     string,
//     //     {
//     //         csvOrgIDs: string;
//     //         assetTypeID: string;
//     //     }
//     // >();


//     private assetTypeStreams = new Map<string, AssetTypeSseSubscription>();

//     constructor(
//         private readonly telemetryPayloadService: TelemetryPayloadService,

//         private readonly aCPSService: AssetCurrentPerformanceSourceService,
//         private readonly currentTelemetryPayloadService: CurrentTelemetryPayloadService,
//         private readonly deviceTypeMetricsAttributeService: DeviceTypeMetricsAttributeService,
//         private readonly iotServerService: IotServerService,
//     ) { }

//     private sirDelivered = 4;
//     // subscribe(assetId: string): Observable<MessageEvent> {

//     //     let stream = this.streams.get(assetId);

//     //     if (!stream) {
//     //         stream = new Subject<MessageEvent>();
//     //         this.streams.set(assetId, stream);
//     //     }

//     //     this.logger.debug(`Client subscribed: ${assetId}`);

//     //     return stream.pipe(
//     //         finalize(() => {

//     //             this.logger.debug(`Client disconnected: ${assetId}`);

//     //             if (!stream!.observed) {
//     //                 this.streams.delete(assetId);
//     //                 this.logger.debug(`Removed stream: ${assetId}`);
//     //             }
//     //         }),
//     //     );
//     //     // if (startTime !== undefined && endTime !== undefined) {
//     //     //     const history = from(
//     //     //         this.fetchHistory(
//     //     //             virtualDeviceId,
//     //     //             metricsAttributeId,
//     //     //             startTime,
//     //     //             endTime,
//     //     //         ),
//     //     //     ).pipe(
//     //     //         filter(data => data.length > 0),
//     //     //         map(data =>
//     //     //             this.toSseEvent(
//     //     //                 // 'HISTORY',
//     //     //                 metricsAttributeId,
//     //     //                 data,
//     //     //             ),
//     //     //         ),
//     //     //     );
//     //     //     return concat(history, liveStream);
//     //     // }
//     //     // return liveStream;
//     // }

//     private sirRequirenment = 'send data immediately after subscrition';
//     async subscribe(assetId: string, virtualDeviceId?: string): Promise<Observable<MessageEvent>> {
//         const key = virtualDeviceId
//             ? this.buildKey(assetId, virtualDeviceId)
//             : this.buildKey(assetId);

//         console.log(assetId)
//         console.log(virtualDeviceId)
//         console.log(key)

//         let stream = this.streams.get(key);
//         if (!stream) {
//             stream = new ReplaySubject<MessageEvent>(1);
//             this.streams.set(key, stream);

//             await this.handleTelemetryInserted([{ assetId } as CurrentTelemetryPayload]);
//         }

//         this.logger.debug(`Client subscribed: ${key}`);

//         return stream.pipe(
//             finalize(() => {
//                 this.logger.debug(`Client disconnected: ${key}`);
//                 if (!stream!.observed) {
//                     this.streams.delete(key);
//                     this.logger.debug(`Removed stream: ${key}`);
//                 }
//             }),
//         );
//     }


//     // async subscribeAssetType(
//     //     csvOrgIDs: string,
//     //     assetTypeID: string,
//     // ): Promise<Observable<MessageEvent>> {

//     //     const trimmedOrgIDs = csvOrgIDs
//     //         .split(',')
//     //         .map(id => id.trim())
//     //         .filter(Boolean)
//     //         .sort()
//     //         .join(',');

//     //     const trimmedAssetTypeID = assetTypeID.trim();

//     //     if (!trimmedOrgIDs || !trimmedAssetTypeID) {
//     //         throw new Error(
//     //             'Organization IDs and Asset Type ID are required',
//     //         );
//     //     }

//     //     const key = `${trimmedOrgIDs}:${trimmedAssetTypeID}`;

//     //     let stream = this.assetTypeStreams.get(key);

//     //     console.log("key", key);
//     //     if (!stream) {
//     //         stream = new ReplaySubject<MessageEvent>(1);

//     //         this.assetTypeStreams.set(key, stream);

//     //         await this.handleAssetTypeTelemetry(
//     //             trimmedOrgIDs,
//     //             trimmedAssetTypeID,
//     //         );
//     //     }

//     //     this.logger.debug(`Asset Type client subscribed: ${key}`);

//     //     return stream.pipe(
//     //         finalize(() => {
//     //             this.logger.debug(
//     //                 `Asset Type client disconnected: ${key}`,
//     //             );

//     //             if (!stream!.observed) {
//     //                 this.assetTypeStreams.delete(key);

//     //                 this.logger.debug(
//     //                     `Removed Asset Type stream: ${key}`,
//     //                 );
//     //             }
//     //         }),
//     //     );
//     // }



//     // private async handleAssetTypeTelemetry(
//     //     csvOrgIDs: string,
//     //     assetTypeID: string,
//     // ) {
//     //     const fnName = this.handleAssetTypeTelemetry.name;

//     //     const key = this.buildAssetTypeKey(
//     //         csvOrgIDs,
//     //         assetTypeID,
//     //     );

//     //     const stream = this.assetTypeStreams.get(key);

//     //     if (!stream) {
//     //         this.logger.debug(
//     //             `${fnName} : No Asset Type stream found for ${key}`,
//     //         );
//     //         return;
//     //     }

//     //     try {
//     //         const assetTypeCurrentPerformance =
//     //             await this.iotServerService.getAssetTypeCurrentPerformanceTelemetry(
//     //                 csvOrgIDs,
//     //                 assetTypeID,
//     //             );
//     //         const message: MessageEvent = {
//     //             data: assetTypeCurrentPerformance,
//     //         };

//     //         stream.next(message);

//     //         this.logger.debug(
//     //             `${fnName} : Published Asset Type telemetry for ${key}`,
//     //         );
//     //     } catch (error) {
//     //         this.logger.error(
//     //             `${fnName} : Error publishing Asset Type telemetry for ${key} : ${getTryCatchErrorStr(error)}`,
//     //         );
//     //     }
//     // }

//     subscribeRtu(msgId: string): Observable<MessageEvent> {

//         let stream = this.rtuStreams.get(msgId);

//         if (!stream) {
//             stream = new ReplaySubject<MessageEvent>(1);
//             this.rtuStreams.set(msgId, stream);
//         }

//         this.logger.debug(
//             `RTU SSE client subscribed: ${msgId}`,
//         );

//         return stream.pipe(
//             finalize(() => {

//                 this.logger.debug(
//                     `RTU SSE client disconnected: ${msgId}`,
//                 );

//                 if (!stream!.observed) {
//                     this.rtuStreams.delete(msgId);

//                     this.logger.debug(
//                         `Removed RTU SSE stream: ${msgId}`,
//                     );
//                 }
//             }),
//         );
//     }


//     publishRtu(
//         msgId: string,
//         message: MessageEvent,
//     ) {
//         const stream = this.rtuStreams.get(msgId);

//         if (stream) {

//             this.logger.debug(
//                 `Publishing RTU response to stream: ${msgId}`,
//             );

//             stream.next(message);

//         } else {

//             this.logger.warn(
//                 `No RTU SSE stream found for msgId: ${msgId}`,
//             );
//         }
//     }

//     private correctWorking = 1;
//     // async subscribe(assetId: string, virtualDeviceId?: string): Promise<Observable<MessageEvent>> {
//     //     // subscribe(assetId: string, virtualDeviceId?: string): Observable<MessageEvent> {

//     //     const key = virtualDeviceId
//     //         ? this.buildKey(assetId, virtualDeviceId)
//     //         : this.buildKey(assetId);

//     //     let stream = this.streams.get(key);
//     //     if (!stream) {
//     //         stream = new Subject<MessageEvent>();
//     //         this.streams.set(key, stream);
//     //     }

//     //     this.logger.debug(`Client subscribed: ${key}`);

//     //     // this is for sending the latest data immediately after subscription
//     //     const initialMessage = await this.buildMessage(assetId, virtualDeviceId);

//     //     if (initialMessage) {
//     //         return stream.pipe(
//     //             startWith(initialMessage),
//     //             finalize(() => {
//     //                 this.logger.debug(`Client disconnected: ${key}`);
//     //                 if (!stream!.observed) {
//     //                     this.streams.delete(key);
//     //                     this.logger.debug(`Removed stream: ${key}`);
//     //                 }
//     //             }),
//     //         );
//     //     }

//     //     return stream.pipe(
//     //         finalize(() => {
//     //             this.logger.debug(`Client disconnected: ${key}`);
//     //             if (!stream!.observed) {
//     //                 this.streams.delete(key);
//     //                 this.logger.debug(`Removed stream: ${key}`);
//     //             }
//     //         }),
//     //     );

//     //     // return stream.pipe(
//     //     //     startWith(initialMessage!),  // this is also for immediately send data
//     //     //     // ...(initialMessage ? [startWith(initialMessage)] : [])
//     //     //     finalize(() => {
//     //     //         this.logger.debug(`Client disconnected: ${key}`);
//     //     //         if (!stream!.observed) {
//     //     //             this.streams.delete(key);
//     //     //             this.logger.debug(`Removed stream: ${key}`);
//     //     //         }
//     //     //     }),
//     //     // );
//     // }

//     publish(assetId: string, message: MessageEvent, virtualDeviceId?: string) {
//         if (virtualDeviceId) {
//             const assetVDKey = this.buildKey(assetId, virtualDeviceId);
//             const assetVDStream = this.streams.get(assetVDKey);

//             if (assetVDStream) {
//                 this.logger.debug(`Publishing to stream: ${assetVDKey}`);
//                 assetVDStream.next(message);
//             }
//             else {
//                 this.logger.error(`No stream found for this virtualDevice ${virtualDeviceId}`);
//             }
//             return;
//         }

//         const assetKey = this.buildKey(assetId);
//         const assetStream = this.streams.get(assetKey);
//         if (assetStream) {
//             this.logger.debug(`Publishing to stream: ${assetStream}`);
//             assetStream.next(message);
//         }
//         else {
//             this.logger.error(`No stream found for assetId: ${assetId}`);
//         }
//     }

//     private buildKey(assetId: string, virtualDeviceId?: string): string {
//         return virtualDeviceId ? `${assetId}:${virtualDeviceId}` : assetId;
//     }

//     hasStream(assetId: string, virtualDeviceId?: string): boolean {
//         const key = virtualDeviceId
//             ? this.buildKey(assetId, virtualDeviceId)
//             : this.buildKey(assetId);

//         return this.streams.has(key);
//     }

//     private paylodV2 = 5;
//     // @OnEvent('telemetry.inserted')
//     // async handleTelemetryInserted(payloads: CurrentTelemetryPayload[]) {
//     //     const fnName = this.handleTelemetryInserted.name;
//     //     if (!payloads || payloads.length === 0) return;

//     //     const assetIds = _.uniq(payloads.map(p => p.assetId).filter(Boolean));

//     //     for (const assetId of assetIds) {
//     //         const aCPSs = await this.aCPSService.findByAssetID(assetId!);

//     //         if (_.isNil(aCPSs) || aCPSs.length === 0) {
//     //             this.logger.warn(`${fnName} No ACPS found for asset ${assetId}, skipping`);
//     //             continue;
//     //         }

//     //         this.logger.debug(`${fnName} Found ${aCPSs.length} ACPS for asset ${assetId}`);

//     //         // const aCPSByKey = new Map<string, AssetCurrentPerformanceSource>();
//     //         // const deviceTypeIDSet = new Set<string>();

//     //         // for (const aCPS of aCPSs) {
//     //         //     console.log("in acps loop");
//     //         //     const aCPSObj = new AssetCurrentPerformanceSource(aCPS);
//     //         //     aCPSByKey.set(aCPSObj.getKey(), aCPSObj);
//     //         //     if (aCPSObj.virtualDevice?.deviceTypeId) {
//     //         //         deviceTypeIDSet.add(aCPSObj.virtualDevice.deviceTypeId);
//     //         //     }
//     //         // }

//     //         // after building aCPSByKey
//     //         // const aCPSByVD = new Map<string, Map<string, AssetCurrentPerformanceSource>>();
//     //         // for (const [k, v] of aCPSByKey.entries()) {
//     //         //     const vdId = v.virtualDeviceId!;
//     //         //     if (!aCPSByVD.has(vdId)) {
//     //         //         aCPSByVD.set(vdId, new Map());
//     //         //     }
//     //         //     aCPSByVD.get(vdId)!.set(k, v);
//     //         // }


//     //         const aCPSByKey = new Map<string, AssetCurrentPerformanceSource>();
//     //         const aCPSByVD = new Map<string, Map<string, AssetCurrentPerformanceSource>>();
//     //         const deviceTypeIDSet = new Set<string>();

//     //         for (const aCPS of aCPSs) {
//     //             const aCPSObj = new AssetCurrentPerformanceSource(aCPS);
//     //             const key = aCPSObj.getKey();
//     //             const vdId = aCPSObj.virtualDeviceId!;

//     //             // build aCPSByKey
//     //             aCPSByKey.set(key, aCPSObj);

//     //             // build aCPSByVD in same loop
//     //             if (!aCPSByVD.has(vdId)) {
//     //                 aCPSByVD.set(vdId, new Map());
//     //             }
//     //             aCPSByVD.get(vdId)!.set(key, aCPSObj);

//     //             // build deviceTypeIDSet in same loop
//     //             if (aCPSObj.virtualDevice?.deviceTypeId) {
//     //                 deviceTypeIDSet.add(aCPSObj.virtualDevice.deviceTypeId);
//     //             }
//     //         }

//     //         let dTMAByKey: { [key: string]: DeviceTypeMetricsAttribute[] } = {};
//     //         if (deviceTypeIDSet.size > 0) {
//     //             dTMAByKey = await this.deviceTypeMetricsAttributeService.dTMAsByByKey(
//     //                 { csvDeviceTypeIDs: [...deviceTypeIDSet].join(',') },
//     //                 false,
//     //                 true,
//     //             );
//     //         }
//     //         const aCPSRepo = new AssetCurrentPerformanceSourceRepo(aCPSs);
//     //         const findCTPLDTOs = aCPSRepo.getFindCTPLDTOs();
//     //         const cTPLs = await this.currentTelemetryPayloadService.findByMultipleConditions(findCTPLDTOs);

//     //         const cTPLsByVD = _.groupBy(cTPLs, (c) => c.virtualDeviceId);

//     //         for (const [virtualDeviceId, vdCTPLs] of Object.entries(cTPLsByVD)) {

//     //             if (!this.hasStream(assetId!, virtualDeviceId)) {
//     //                 this.logger.debug(`No stream found for virtualDevice: ${virtualDeviceId}`);
//     //                 continue;
//     //             }

//     //             // const vdACPSByKey = new Map<string, AssetCurrentPerformanceSource>();
//     //             // for (const [key, acps] of aCPSByKey.entries()) {
//     //             //     if (acps.virtualDeviceId === virtualDeviceId) {
//     //             //         vdACPSByKey.set(key, acps);
//     //             //     }
//     //             // }

//     //             // O(1) lookup instead of O(n) filter loop every iteration
//     //             const vdACPSByKey = aCPSByVD.get(virtualDeviceId) ?? new Map();


//     //             const vdMessage = {
//     //                 // data: getTPLV3DTO(vdCTPLs, vdACPSByKey, CurrentTelemetryPayload, dTMAByKey),
//     //             };

//     //             // this.publish(assetId!, vdMessage, virtualDeviceId);
//     //         }

//     //         if (this.hasStream(assetId!)) {
//     //             // const message = { data: getTPLV3DTO(cTPLs, aCPSByKey, CurrentTelemetryPayload, dTMAByKey) };
//     //             // this.publish(assetId!, message);
//     //         }
//     //         else {
//     //             this.logger.debug(`No stream found for assetId: ${assetId}`);
//     //         }
//     //     }
//     // }


//     private unCommentBelowLine = '4';
//     // @OnEvent('telemetry.inserted')
//     async handleTelemetryInserted(payloads: CurrentTelemetryPayload[]) {
//         const fnName = this.handleTelemetryInserted.name;

//         if (_.isEmpty(payloads)) {
//             return;
//         }

//         const assetIds = _.uniq(payloads.map(p => p.assetId).filter(Boolean));

//         for (const assetId of assetIds) {
//             const aCPSs = await this.aCPSService.findByAssetID(assetId!);

//             if (_.isEmpty(aCPSs)) {
//                 this.logger.debug(
//                     `${fnName} : No ACPS found for asset ${assetId}, skipping`,
//                 );
//                 continue;
//             }

//             this.logger.debug(
//                 `${fnName} : Found ${aCPSs.length} ACPS for asset ${assetId}`,
//             );

//             const aCPSByKey = new Map<string, AssetCurrentPerformanceSource>();
//             const aCPSByVD = new Map<
//                 string,
//                 Map<string, AssetCurrentPerformanceSource>
//             >();
//             const deviceTypeIDSet = new Set<string>();

//             for (const aCPS of aCPSs) {
//                 const aCPSObj = new AssetCurrentPerformanceSource(aCPS);

//                 aCPSByKey.set(aCPSObj.getKey(), aCPSObj);

//                 const vdId = aCPSObj.virtualDeviceId!;

//                 if (!aCPSByVD.has(vdId)) {
//                     aCPSByVD.set(vdId, new Map());
//                 }

//                 aCPSByVD.get(vdId)!.set(aCPSObj.getKey(), aCPSObj);

//                 if (aCPSObj.virtualDevice?.deviceTypeId) {
//                     deviceTypeIDSet.add(aCPSObj.virtualDevice.deviceTypeId);
//                 }
//             }

//             let dTMAsByKey: _.Dictionary<DeviceTypeMetricsAttribute[]> = {};

//             if (deviceTypeIDSet.size > 0) {
//                 dTMAsByKey =
//                     await this.deviceTypeMetricsAttributeService.dTMAsByByKey(
//                         {
//                             csvDeviceTypeIDs: [...deviceTypeIDSet].join(','),
//                         },
//                         false,
//                         true,
//                     );
//             }

//             const aCPSRepo = new AssetCurrentPerformanceSourceRepo(aCPSs);

//             const findCTPLDTOs = aCPSRepo.getFindCTPLDTOs();

//             const cTPLs =
//                 await this.currentTelemetryPayloadService.findByMultipleConditions(
//                     findCTPLDTOs,
//                 );

//             const cTPLsByVD = _.groupBy(cTPLs, c => c.virtualDeviceId);

//             for (const [virtualDeviceId, vdCTPLs] of Object.entries(cTPLsByVD)) {
//                 if (!this.hasStream(assetId!, virtualDeviceId)) {
//                     this.logger.debug(
//                         `${fnName} : No stream found for virtualDevice ${virtualDeviceId}`,
//                     );
//                     continue;
//                 }

//                 const vdACPSByKey =
//                     aCPSByVD.get(virtualDeviceId) ?? new Map();

//                 const vdMessage = {
//                     // data: getTPLV3DTO(
//                     //     vdCTPLs,
//                     //     CurrentTelemetryPayload,
//                     //     {
//                     //         aCPSByKey: vdACPSByKey,
//                     //         dTMAsByKey,
//                     //     },
//                     // ),
//                 }

//                 // this.publish(
//                 //     assetId!,
//                 //     vdMessage,
//                 //     virtualDeviceId,
//                 // );
//             }

//             if (this.hasStream(assetId!)) {
//                 const message = {
//                     // data: getTPLV3DTO(
//                     //     cTPLs,
//                     //     CurrentTelemetryPayload,
//                     //     {
//                     //         aCPSByKey,
//                     //         dTMAsByKey,
//                     //     },
//                     // ),
//                 }

//                 // this.publish(assetId!, message);
//             } else {
//                 this.logger.debug(
//                     `${fnName} : No stream found for asset ${assetId}`,
//                 );
//             }
//         }
//     }


//     private buildAssetTypeKey(csvOrgIDs: string, assetTypeID: string) {
//         // return `${csvOrgIDs}:${assetTypeID}`;
//         return csvOrgIDs + KEY_SEPARATOR + assetTypeID;
//     }

//     async subscribeAssetType(csvOrgIDs: string, assetTypeID: string): Promise<Observable<MessageEvent>> {
//         const trimmedOrgIDs = csvOrgIDs.split(',').map(id => id.trim()).filter(Boolean).sort().join(',');
//         const trimmedAssetTypeID = assetTypeID.trim();

//         if (!trimmedOrgIDs || !trimmedAssetTypeID) {
//             throw new Error('Organization IDs and Asset Type ID are required');
//         }

//         const key = this.buildAssetTypeKey(trimmedOrgIDs, trimmedAssetTypeID);

//         let sub = this.assetTypeStreams.get(key);

//         if (!sub) {
//             sub = {
//                 csvOrgIDs: trimmedOrgIDs,
//                 assetTypeID: trimmedAssetTypeID,
//                 stream: new ReplaySubject<MessageEvent>(1),
//             };
//             this.assetTypeStreams.set(key, sub);

//             await this.handleAssetTypeTelemetry(key);
//         }

//         this.logger.debug(`Asset Type client subscribed: ${key}`);

//         return sub.stream.pipe(
//             finalize(() => {
//                 this.logger.debug(`Asset Type client disconnected: ${key}`);
//                 if (!sub!.stream.observed) {
//                     this.assetTypeStreams.delete(key);
//                     this.logger.debug(`Removed Asset Type stream: ${key}`);
//                 }
//             }),
//         );
//     }

//     async handleAssetTypeTelemetryCron() {
//         const fnName = this.handleAssetTypeTelemetryCron.name;
//         const keys = Array.from(this.assetTypeStreams.keys());

//         if (_.isEmpty(keys)) {
//             this.logger.debug(`${fnName} : No active Asset Type SSE streams`);
//             return;
//         }

//         this.logger.debug(`${fnName} : Processing ${keys.length} Asset Type streams`);

//         for (const key of keys) {
//             this.handleAssetTypeTelemetry(key);
//         }
//     }


//     private async handleAssetTypeTelemetry(key: string) {
//         const fnName = this.handleAssetTypeTelemetry.name;

//         const sub = this.assetTypeStreams.get(key);
//         if (!sub) {
//             this.logger.debug(`${fnName} : No Asset Type stream found for ${key}`);
//             return;
//         }
//         //
//         try {
//             const data = await this.iotServerService.getAssetTypeCurrentPerformanceTelemetry(
//                 sub.csvOrgIDs,
//                 sub.assetTypeID,
//             );
//             sub.stream.next({ data } as MessageEvent);
//             this.logger.debug(`${fnName} : Published Asset Type telemetry for ${key}`);
//         } catch (error) {
//             this.logger.error(
//                 `${fnName} : Error publishing Asset Type telemetry for ${key} : ${getTryCatchErrorStr(error)}`,
//             );
//         }
//     }

//     // @Cron('*/5 * * * *')
//     // async handleAssetTypeTelemetryCron() {
//     //     const fnName = this.handleAssetTypeTelemetryCron.name;

//     //     const activeStreams = Array.from(
//     //         this.assetTypeStreams.keys(),
//     //     );

//     //     console.log('active streams', activeStreams);

//     //     if (_.isEmpty(activeStreams)) {
//     //         this.logger.debug(
//     //             `${fnName} : No active Asset Type SSE streams`,
//     //         );
//     //         return;
//     //     }
//     //     this.logger.debug(
//     //         `${fnName} : Processing ${activeStreams.length} Asset Type streams`,
//     //     );

//     //     for (const key of activeStreams) {
//     //         // const streamData = this.assetTypeStreamSubscriptions.get(key);

//     //         // if (!streamData || !this.assetTypeStreams.has(key)) {
//     //         if (!this.assetTypeStreams.has(key)) {
//     //             this.logger.debug(`No stream found for this key: ${key}`);
//     //             continue;
//     //         }
//     //         await this.handleAssetTypeTelemetry(
//     //             streamData.csvOrgIDs,
//     //             streamData.assetTypeID,
//     //         );
//     //     }
//     // }




//     private wokring = 4;
//     // private async buildMessage(assetId: string, virtualDeviceId?: string) {
//     //     const aCPSs = await this.aCPSService.findByAssetID(assetId);

//     //     if (_.isNil(aCPSs) || aCPSs.length === 0) {
//     //         this.logger.error(`buildMessage: No ACPS found for asset ${assetId}`);
//     //         return null;
//     //     }

//     //     const aCPSByKey = new Map<string, AssetCurrentPerformanceSource>();
//     //     const deviceTypeIDSet = new Set<string>();

//     //     for (const aCPS of aCPSs) {
//     //         const aCPSObj = new AssetCurrentPerformanceSource(aCPS);
//     //         aCPSByKey.set(aCPSObj.getKey(), aCPSObj);
//     //         if (aCPSObj.virtualDevice?.deviceTypeId) {
//     //             deviceTypeIDSet.add(aCPSObj.virtualDevice.deviceTypeId);
//     //         }
//     //     }

//     //     let dTMAByKey: { [key: string]: DeviceTypeMetricsAttribute[] } = {};
//     //     if (deviceTypeIDSet.size > 0) {
//     //         dTMAByKey = await this.deviceTypeMetricsAttributeService.dTMAsByByKey(
//     //             { csvDeviceTypeIDs: [...deviceTypeIDSet].join(',') },
//     //             false,
//     //             true,
//     //         );
//     //     }

//     //     const aCPSRepo = new AssetCurrentPerformanceSourceRepo(aCPSs);
//     //     const findCTPLDTOs = aCPSRepo.getFindCTPLDTOs();
//     //     const cTPLs = await this.currentTelemetryPayloadService.findByMultipleConditions(findCTPLDTOs);

//     //     if (!cTPLs || cTPLs.length === 0) return null;

//     //     // if virtualDeviceId given -> build VD-scoped message
//     //     if (virtualDeviceId) {
//     //         const vdCTPLs = cTPLs.filter(c => c.virtualDeviceId === virtualDeviceId);
//     //         const vdACPSByKey = new Map<string, AssetCurrentPerformanceSource>();
//     //         for (const [k, v] of aCPSByKey.entries()) {
//     //             if (v.virtualDeviceId === virtualDeviceId) {
//     //                 vdACPSByKey.set(k, v);
//     //             }
//     //         }
//     //         return { data: getTPLV3DTO(vdCTPLs, vdACPSByKey, CurrentTelemetryPayload, dTMAByKey) };
//     //     }

//     //     // no virtualDeviceId -> build full asset snapshot
//     //     return { data: getTPLV3DTO(cTPLs, aCPSByKey, CurrentTelemetryPayload, dTMAByKey) };
//     // }

//     // publish(
//     //     virtualDeviceId: string,
//     //     payloads: CurrentTelemetryPayload[],
//     // ) {

//     //     const groupedByMetric = new Map<string, CurrentTelemetryPayload[]>();

//     //     for (const payload of payloads) {

//     //         const metricsAttributeId = payload.metric?.metricsAttributeId;

//     //         if (!metricsAttributeId) {
//     //             continue;
//     //         }

//     //         const group = groupedByMetric.get(metricsAttributeId);

//     //         if (group) {
//     //             group.push(payload);
//     //         } else {
//     //             groupedByMetric.set(metricsAttributeId, [payload]);
//     //         }
//     //     }

//     //     for (const [metricsAttributeId, metricPayloads] of groupedByMetric.entries()) {

//     //         const key = virtualDeviceId + KEY_SEPARATOR + metricsAttributeId;
//     //         const stream = this.streams.get(key);

//     //         if (!stream) {
//     //             this.logger.error('There is not any stream');
//     //             continue;
//     //         }

//     //         stream.next(
//     //             this.toSseEvent(
//     //                 'LIVE',
//     //                 metricsAttributeId,
//     //                 metricPayloads,
//     //             ),
//     //         );
//     //     }
//     // }

//     // SSE service - now dead simple


//     private SirDelivered = 4;
//     // publish(assetId: string, message: MessageEvent) {
//     //     const stream = this.streams.get(assetId);
//     //     if (!stream) {
//     //         this.logger.error(`No stream found for assetId: ${assetId}`);
//     //         return;
//     //     }
//     //     stream.next(message);
//     // }

//     private idk = 4;
//     // publish(
//     //     assetId: string,
//     //     payloads: CurrentTelemetryPayload[],
//     //     aCPSByKey: Map<string, AssetCurrentPerformanceSource>,
//     //     dTMAByKey: _.Dictionary<DeviceTypeMetricsAttribute[]>,
//     // ) {
//     //     const stream = this.streams.get(assetId);
//     //     if (!stream) return;

//     //     const message = this.buildDto(payloads, aCPSByKey, dTMAByKey);
//     //     stream.next(message);
//     // }

//     // private buildDto(
//     //     payloads: CurrentTelemetryPayload[],
//     //     aCPSByKey: Map<string, AssetCurrentPerformanceSource>,
//     //     dTMAByKey: _.Dictionary<DeviceTypeMetricsAttribute[]>,
//     // ): MessageEvent {
//     //     return {
//     //         data: getTPLV3DTO(payloads, aCPSByKey, CurrentTelemetryPayload, dTMAByKey),
//     //     };
//     // }

//     // publish(virtualDeviceId: string, payloads: CurrentTelemetryPayload[]) {
//     //     const stream = this.streams.get(virtualDeviceId);

//     //     if (!stream) return;

//     //     const message = this.buildDto(payloads)

//     //     stream.next(message);
//     // }

//     // private buildDto(payloads: CurrentTelemetryPayload[]): MessageEvent {
//     //     const first = payloads[0];

//     //     return {
//     //         data: {
//     //             telemetryDevice: TelemetryDevice.createFromTelemetry(first),
//     //             metrics: payloads.map(p => getMetricDTO(p.metric)),
//     //         },
//     //     };
//     // }

//     private idk2 = 4;
//     // async handleTelemetryInserted(payloads: CurrentTelemetryPayload[]) {
//     //     // async handleTelemetryInserted(assetId: string) {
//     //     const fnName = this.handleTelemetryInserted.name;

//     //     if (!payloads || payloads.length === 0) {
//     //         this.logger.error(`Empty payloads`);
//     //         return;
//     //     }

//     //     const assetIds = _.uniq(payloads.map(p => p.assetId).filter(Boolean));

//     //     for (const assetId of assetIds) {
//     //         const aCPSs = await this.aCPSService.findByAssetID(assetId!);
//     //         // console.log('assets', aCPSs);

//     //         if (_.isNil(aCPSs) || aCPSs.length === 0) {
//     //             this.logger.warn(`${fnName} No ACPS found for asset ${assetId}, skipping`);
//     //             continue;
//     //         }
//     //         else {
//     //             this.logger.debug(`${fnName} Found ${aCPSs.length} ACPS for asset ${assetId}`);

//     //             const aCPSByKey = new Map<string, AssetCurrentPerformanceSource>();
//     //             const deviceTypeIDSet = new Set<string>();

//     //             for (const aCPS of aCPSs) {
//     //                 const aCPSObj = new AssetCurrentPerformanceSource(aCPS);
//     //                 aCPSByKey.set(aCPSObj.getKey(), aCPSObj);

//     //                 if (aCPSObj.virtualDevice?.deviceTypeId) {
//     //                     deviceTypeIDSet.add(aCPSObj.virtualDevice.deviceTypeId);
//     //                 }
//     //             }
//     //             console.log(deviceTypeIDSet.size);

//     //             let dTMAByKey: { [key: string]: DeviceTypeMetricsAttribute[] } = {};
//     //             if (deviceTypeIDSet.size > 0) {
//     //                 dTMAByKey = await this.deviceTypeMetricsAttributeService.dTMAsByByKey(
//     //                     { csvDeviceTypeIDs: [...deviceTypeIDSet].join(',') },
//     //                     false,
//     //                     true,
//     //                 );
//     //             }

//     //             console.log("keys", dTMAByKey);

//     //             const aCPSRepo = new AssetCurrentPerformanceSourceRepo(aCPSs);
//     //             const findCTPLDTOs = aCPSRepo.getFindCTPLDTOs();
//     //             const cTPLs = await this.currentTelemetryPayloadService.findByMultipleConditions(findCTPLDTOs);

//     //             const message = {
//     //                 data: getTPLV3DTO(cTPLs, aCPSByKey, CurrentTelemetryPayload, dTMAByKey),
//     //             };

//     //             this.publish(assetId!, message);
//     //         }
//     //     }
//     // }

// }





// // private fetchHistory(
// //     virtualDeviceId: string,
// //     metricsAttributeId: string,
// //     startTime: number,
// //     endTime: number,
// // ) {

// //     const dto = new FindTelemetryPayloadForAPeriod({
// //         virtualDeviceId,
// //         metricsAttributeId,
// //         startTime,
// //         endTime,
// //     });

// //     return this.telemetryPayloadService.findForATimePeriod(dto);
// // }