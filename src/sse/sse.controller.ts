// telemetry-sse.controller.ts
import { Body, Controller, Post, Query, Sse } from '@nestjs/common';
// import { SseService } from './sseV2.service';
// import { SseService } from './sse.service';
import { SseV2Service } from './sseV2.service';
import { CurrentTelemetryPayload } from 'src/current-telemetry-payload/entities/current-telemetry-payload.entity';
// import { SseService } from './sse.service';

@Controller('sse')
export class SseController {
    constructor(
        // private readonly sseService: SseService,
        private readonly sseV2Service: SseV2Service
    ) { }

    // @Sse('stream')
    stream(
        @Query('assetId') assetId: string,
        @Query('virtualDeviceId') virtualDeviceId: string,
    ) {
        console.log('sse controller');

        // return this.sseV2Service.subscribe(
        //     assetId,
        //     virtualDeviceId,
        // );
    }

    @Sse('asset')
    streamByAssetId(@Query('assetId') assetId: string) {
        return this.sseV2Service.subscribeAsset(assetId);
    }



    @Post('test/telemetry-inserted')
    async testTelemetryInserted(
        @Body() payloads: CurrentTelemetryPayload[],
    ) {
        await this.sseV2Service.handleTelemetryInserted2(payloads);

        return {
            success: true,
            message: 'handleTelemetryInserted2 executed manually',
            payloadCount: payloads.length,
        };
    }

    @Sse('asset-type')
    assetTypeStream(
        @Query('csvOrgIDs') csvOrgIDs: string,
        @Query('assetTypeID') assetTypeID: string,
    ) {
        return this.sseV2Service.subscribeAssetType(
            csvOrgIDs,
            assetTypeID,
        );
    }

    @Post('asset-type-trigger')
    async triggerAssetTypeCron() {
        // await this.sseService.handleAssetTypeTelemetryCron();
        return { message: 'Asset type cron triggered' };
    }

    @Post('publish')
    publish() {
        // this.sseService.publish("Lift:vd", []);
    }

    @Post('handle')
    handleEvent(@Query('assetId') assetId: string) {
        // return this.sseService.handleTelemetryInserted(assetId);
    }


    @Sse('rtu')
    rtuResponse(
        @Query('msgId') msgId: string,
    ) {
        // return this.sseService.subscribeRtu(msgId);
    }
}