
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { winstonServerLogger } from 'src/app_config/serverWinston.config';
import { initializeApp, applicationDefault, Credential } from 'firebase-admin/app';
import { getMessaging, Message } from 'firebase-admin/messaging';




@Injectable()
export class FirebaseService {
  private readonly logger = winstonServerLogger(FirebaseService.name);
  private readonly firebaseCredential: Credential;
  private readonly projectId: string;

  constructor(
    private readonly configService: ConfigService,
  ) {
    try {
      this.logger.debug('Initializing Firebase');
      // const projectId = this.configService.get<string>('PROJECT_ID');
      this.projectId = this.configService.getOrThrow<string>('PROJECT_ID');
      this.firebaseCredential = applicationDefault();

      this.logger.debug(`Firebase projectId : ${this.projectId}`);

      initializeApp({
        credential: this.firebaseCredential,
        projectId: this.projectId,
      });
      // initializeApp({
      //   credential: applicationDefault(),
      //   // we have to set env variable named :
      //   // GOOGLE_APPLICATION_CREDENTIALS=E:/.../firebase-admin-sdk.json (path to admin sdk)
      //   projectId: projectId,
      //   // projectId: 'notify-demo-3be73',
      // });

      this.logger.debug('Firebase initialized');
    } catch (error) {
      this.logger.error('Firebase initialitation failed', error);
    }
  }

  async subscribeToOrgId(
    fid: string,
    orgId: string,
  ) {
    const fnName = this.subscribeToOrgId.name;

    this.logger.debug(`${fnName} : Start : OrgId : ${orgId}`);

    await this.subscribeToTopic(fid, orgId);

    this.logger.debug(
      `${fnName} : Successfully subscribed to OrgId : ${orgId}`,
    );

  }

  async subscribeToTopic(fid: string, topic: string) {
    const fnName = this.subscribeToTopic.name;

    this.logger.debug(`${fnName} : Start`);
    this.logger.debug(`${fnName} : topic : ${topic}`);

    try {
      const url = new URL(
        `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(
          this.projectId,
        )}/registrations/${encodeURIComponent(fid)}/topicSubscriptions`,
      );

      url.searchParams.set('topicName', topic);

      const result = await this.executeTopicRequest(
        'POST',
        url.toString(),
      );

      this.logger.debug(
        `${fnName} : Subscribed FID to ${topic}`,
      );

      // return result;
    } catch (error) {
      this.logger.error(
        `${fnName} : Error subscribing to topic : ${topic}`,
        error,
      );

      throw error;
    } finally {
      this.logger.debug(`${fnName} : End`);
    }
  }




  async unsubscribeFromTopic(fid: string, topic: string) {
    const fnName = this.unsubscribeFromTopic.name;

    this.logger.debug(`${fnName} : Start`);
    this.logger.debug(`${fnName} : topic : ${topic}`);

    try {
      const url =
        `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(
          this.projectId,
        )}/registrations/${encodeURIComponent(fid)}` +
        `/topicSubscriptions/${encodeURIComponent(topic)}?allowMissing=true`;

      const result = await this.executeTopicRequest(
        'DELETE',
        url,
      );

      this.logger.debug(
        `${fnName} : Unsubscribed FID from ${topic}`,
      );

      return result;
    } catch (error) {
      this.logger.error(
        `${fnName} : Error unsubscribing from topic : ${topic}`,
        error,
      );

      throw error;
    } finally {
      this.logger.debug(`${fnName} : End`);
    }
  }



  private async executeTopicRequest(
    method: 'POST' | 'DELETE',
    url: string,
  ) {
    const credentials = await this.firebaseCredential.getAccessToken();

    if (!credentials.access_token) {
      throw new Error('Unable to retrieve Firebase access token');
    }

    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${credentials.access_token}`,
        'Content-Type': 'application/json',
      },
      body: method === 'POST' ? '{}' : undefined,
      signal: AbortSignal.timeout(15000),
    });


    if (method === 'POST' && response.status === 409) {
      this.logger.debug(
        'Firebase : FID is already subscribed to this topic',
      );

      return {
        success: true,
        alreadySubscribed: true,
      };
    }

    if (!response.ok) {
      const errorResponse = await response.text();

      throw new Error(
        `Firebase ${method} failed. Status: ${response.status}, Response: ${errorResponse}`,
      );
    }

    return response.status === 204
      ? { success: true }
      : await response.json();
  }

  async sendNotificationToTopic(
    // orgId: string,
    messages: Message[],
  ) {
    const fnName = this.sendNotificationToTopic.name;

    const response = await getMessaging().sendEach(messages);

    this.logger.debug(
      `${fnName} : Notification sent successfully : ${JSON.stringify(response)}`,
    );

    return response;

  }
}



