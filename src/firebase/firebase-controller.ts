import { Body, Controller, Delete, Post } from '@nestjs/common';
import { FirebaseService } from './firebase.service';

@Controller('firebase')
export class FirebaseController {
  constructor(private readonly firebaseService: FirebaseService) { }

  @Post('subscribe')
  // async subscribe(@Body() body: { token: string; topic: string }) {
  async subscribe(@Body() body: { fid: string; orgId: string }) {
    return await this.firebaseService.subscribeToTopic(body.fid, body.orgId);
  }


  @Delete('unsubscribe')
  // async unsubscribe(@Body() body: { token: string; topic: string }) {
  async unsubscribe(@Body() body: { fid: string; orgId: string }) {
    return await this.firebaseService.unsubscribeFromTopic(
      body.fid,
      body.orgId,
    );
  }
}
