import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { winstonServerLogger } from 'src/app_config/serverWinston.config';
import { initializeApp, applicationDefault, Credential } from 'firebase-admin/app';
import { getMessaging, Message } from 'firebase-admin/messaging';
import { CacheMappingService } from 'src/cache-maps/cache-maps.service';


@Injectable()
export class FirebaseService {
  private readonly logger = winstonServerLogger(FirebaseService.name);
  private readonly firebaseCredential: Credential;
  // private readonly projectId: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly cacheMappingService: CacheMappingService,
  ) {
    try {
      this.logger.debug('Initializing Firebase');
      const projectId = this.configService.getOrThrow<string>('PROJECT_ID');
      this.firebaseCredential = applicationDefault();

      // this.logger.debug(`Firebase projectId : ${this.projectId}`);

      // initializeApp({
      //   credential: this.firebaseCredential,
      //   projectId: this.projectId,
      // });

      initializeApp({
        credential: applicationDefault(),
        // we have to set env variable named :
        // GOOGLE_APPLICATION_CREDENTIALS=E:/.../firebase-admin-sdk.json (path to admin sdk)
        projectId: projectId,
      });
      this.logger.debug('Firebase initialized');
    } catch (error) {
      this.logger.error('Firebase initialitation failed', error);
    }
  }

  async subscribeToTopic(fid: string, orgId: string) {
    const fnName = this.subscribeToTopic.name;
    this.logger.debug(`${fnName} : Start : OrgId : ${orgId}`);

    const cachedOrgId = this.cacheMappingService.getFidOrg(fid);

    if (cachedOrgId === orgId) {
      this.logger.debug(`${fnName} : Already subscribed to OrgId : ${orgId}`);
      return;
    }

    if (cachedOrgId) {
      // org changed: drop the old topic first, but don't block the new subscription
      await this.unsubscribeFromTopic(fid, cachedOrgId);
    }

    const result = await getMessaging().subscribeToTopic(fid, orgId);

    if (result.failureCount > 0) {
      this.logger.error(
        `${fnName} : failed : ${orgId}`,
        result.errors.map((e) => e.error.toJSON()),
      );
      throw new Error(`Subscribe failed for OrgId ${orgId}`);
    }

    this.cacheMappingService.setFidOrg(fid, orgId);

    this.logger.debug(`${fnName} : Successfully subscribed to OrgId : ${orgId}`);
  }


  async unsubscribeFromTopic(fid: string, topic: string) {
    const fnName = this.unsubscribeFromTopic.name;

    this.logger.debug(`${fnName} : Start`);
    this.logger.debug(`${fnName} : topic : ${topic}`);

    const result = await getMessaging().unsubscribeFromTopic(fid, topic);

    if (result.failureCount > 0) {
      this.logger.error(
        `${fnName} : failed : ${topic}`,
        result.errors.map((e) => e.error.toJSON()),
      );
      throw new Error(`Unsubscribe failed for topic ${topic}`);
    }

    this.logger.debug(`${fnName} : Unsubscribed FID from ${topic}`);
  }


  async sendNotificationToTopic(messages: Message[]) {
    const fnName = this.sendNotificationToTopic.name;

    const response = await getMessaging().sendEach(messages);

    this.logger.debug(
      `${fnName} : Notification sent successfully : ${JSON.stringify(response)}`,
    );
    return response;
  }
}



