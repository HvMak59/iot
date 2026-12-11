import { Body, Controller, Delete, Post, Query } from '@nestjs/common';
import { FirebaseService } from './firebase.service';

@Controller('firebase')
export class FirebaseController {
  constructor(private readonly firebaseService: FirebaseService) { }

  @Post('subscribe')
  // async subscribe(@Body() body: { token: string; topic: string }) {
  async subscribe(@Body() body: { fid: string; orgId: string }) {
    return await this.firebaseService.subscribeToOrgId(body.fid, body.orgId);
  }


  @Delete('unsubscribe')
  async unsubscribe(@Body() body: { token: string; topic: string }) {
    return await this.firebaseService.unsubscribeFromTopic(
      body.token,
      body.topic,
    );
  }

}
