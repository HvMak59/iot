// telemetry-sse.controller.ts
import { Controller, Post, Query, Sse } from '@nestjs/common';
import { SseService } from './sse.service';

@Controller('sse')
export class SseController {
    constructor(private readonly sseService: SseService) { }

    @Sse('stream')
    stream(
        @Query('assetId') assetId: string,
        @Query('virtualDeviceId') virtualDeviceId: string,
    ) {
        console.log('sse controller');

        return this.sseService.subscribe(
            assetId,
            virtualDeviceId,
        );
    }

    @Sse('asset-type-stream')
    assetTypeStream(
        @Query('csvOrgIDs') csvOrgIDs: string,
        @Query('assetTypeID') assetTypeID: string,
    ) {
        return this.sseService.subscribeAssetType(
            csvOrgIDs,
            assetTypeID,
        );
    }

    @Post('asset-type-trigger')
    async triggerAssetTypeCron() {
        await this.sseService.handleAssetTypeTelemetryCron();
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
        return this.sseService.subscribeRtu(msgId);
    }
}