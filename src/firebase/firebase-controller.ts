import { Body, Controller, Delete, Post, Query } from '@nestjs/common';
import { FirebaseService } from './firebase.service';
import { getMessaging } from 'firebase-admin/messaging';

@Controller('firebase')
export class FirebaseController {
  constructor(private readonly firebaseService: FirebaseService) { }

  @Post('subscribe')
  // async subscribe(@Body() body: { token: string; topic: string }) {
  async subscribe(@Body() body: { fid: string; orgId: string }) {
    return await this.firebaseService.subscribeToOrgId(body.fid, body.orgId);
  }


  @Delete('unsubscribe')
  // async unsubscribe(@Body() body: { token: string; topic: string }) {
  async unsubscribe(@Body() body: { fid: string; orgId: string }) {
    return await this.firebaseService.unsubscribeFromTopic(
      body.fid,
      body.orgId,
    );
  }



  @Post('debug-send')
  async debugSend(@Body() body: { fid: string }) {
    const alert = {
      id: 'debug-1',
      asset: { orgId: 'debug' },
      assetId: 'DEBUG-ASSET',
      deviceId: 'DEBUG-DEVICE',
      virtualDeviceId: 'DEBUG-VD',
      alertId: 'DEBUG',
      message: 'Direct send test',
      openDateTime: Date.now(),
      closeDateTime: null,
    };
    const messageId = await getMessaging().send({
      token: body.fid,
      notification: { title: 'debug', body: 'direct send' },
      data: { alerts: JSON.stringify([alert]) },
    });
    return { messageId };
  }

}
