import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Alert } from 'src/alert/entities/alert.entity';
import { FirebaseService } from 'src/firebase/firebase.service';
import { winstonServerLogger } from 'src/app_config/serverWinston.config';
import { CreatedAndClosedAlerts } from 'src/app_config/constants';
import { getTryCatchErrorStr } from 'src/utils/others';
import { Message } from 'firebase-admin/messaging';
import _ from 'lodash';
import { OrgService } from 'src/org/org.service';
import { CacheMappingService } from 'src/cache-maps/cache-maps.service';
import { WhatsAppService } from 'src/whatsapp/whatsapp.service';

@Injectable()
export class AlertEventsListener {
	constructor(
		private readonly firebaseService: FirebaseService,
		private readonly cacheSrvcService: CacheMappingService,
		private readonly orgService: OrgService,
		private readonly whatsAppService: WhatsAppService
	) { }

	private readonly logger = winstonServerLogger(AlertEventsListener.name);

	@OnEvent(CreatedAndClosedAlerts)
	async sendAlertNotificationToFirebase(alertsInput: Alert[]) {
		const fnName = this.sendAlertNotificationToFirebase.name;

		this.logger.debug(`${fnName} : Start`);

		this.logger.info(
			`${fnName} Received number of alerts : ${alertsInput.length}`,
		);

		const alertsByAssetId = _.groupBy(alertsInput, (alert) => alert.assetId);

		this.logger.info(
			`${fnName} : alertsByAssetId size : ${Object.keys(alertsByAssetId).length}`,
		);

		const assetIds = Object.keys(alertsByAssetId);

		const csvAssetIDs = assetIds.join(',');

		const orgIdsByAssetIds =
			await this.cacheSrvcService.getOrgIdByAssetId(csvAssetIDs);

		const assetTypesByAssetIds =
			await this.cacheSrvcService.getAssetTypeIdByAssetId(csvAssetIDs);

		const alertsByOrgId: Map<string, Alert[]> = new Map();
		for (const [assetId, alerts] of Object.entries(alertsByAssetId)) {
			const orgId = orgIdsByAssetIds.get(assetId);
			if (orgId) {
				const alertsForAnOrgId = alertsByOrgId.get(orgId) || [];
				alertsForAnOrgId.push(...alerts);
				alertsByOrgId.set(orgId, alertsForAnOrgId);
			} else {
				this.logger.debug(`${fnName} : No orgId found for assetId : ${assetId}`);
			}
		}

		const messages: Message[] = [];
		const whatsAppMessages: string[] = [];


		for (const [orgId, alerts] of alertsByOrgId.entries()) {
			const ascendentOrgIds = await this.orgService.findAscendentsOrgIDs(orgId);

			// NEW: destinations = the alert's own org + all its ascendants
			const topics = [...new Set([orgId, ...ascendentOrgIds])];

			const dataAlerts = [];
			// const notificationBodies: string[] = [];

			for (const alert of alerts) {
				dataAlerts.push({
					id: alert.id,
					asset: {
						orgId: orgId,
						assetTypeId: assetTypesByAssetIds.get(alert.assetId),
						org: {
							ancestorIDs: ascendentOrgIds,
						},
					},
					alertType: alert.alertType,
					alertLevel: alert.alertLevel,
					assetId: alert.assetId,
					deviceId: alert.deviceId,
					virtualDeviceId: alert.virtualDeviceId,
					alertId: alert.alertId,
					message: alert.message,
					openDateTime: alert.openDateTime,
					closeDateTime: alert.closeDateTime,
				});

				// const alertBodyStatus = alert.closeDateTime ? 'closed' : 'created';
				// const alertMsgDesc = alert.message ?? alert.id;
				// notificationBodies.push(
				// 	`Alert ${alertMsgDesc} ${alertBodyStatus} on asset: ${alert.assetId}`,
				// );

				const alertBodyStatus = alert.closeDateTime ? 'closed' : 'created';
				const alertMsgDesc = alert.message ?? alert.id;
				const alertMsg = `${alertMsgDesc} ${alertBodyStatus} alert on asset ${alert.assetId}`;

				whatsAppMessages.push(alertMsg);
			}

			// every topic (own org + ascendants) gets the notifications and the data message
			for (const topic of topics) {
				// for (const body of notificationBodies) {
				// messages.push({
				// 	topic,
				// 	notification: { body },
				// });
				// }

				// this.logger.info(
				// 	`${fnName} : Org id : ${orgId} : No of Notification Alerts to be sent : ${messages.length}`,
				// );

				messages.push({
					topic,
					data: { alerts: JSON.stringify([...dataAlerts]) },
				});
			}
			this.logger.info(
				`${fnName} : Org id : ${orgId} : Topics : ${JSON.stringify(topics)} : No of Data Alerts to be sent : ${dataAlerts.length}`,
			);

			if (messages.length === 0) {
				this.logger.info('No messages to send');
				return;
			}
			try {
				const response =
					await this.firebaseService.sendNotificationToTopic(messages);
				this.logger.debug(
					`${fnName} : Firebase response : ${JSON.stringify(response)}`,
				);
				if (response.failureCount > 0) {
					this.logger.error(
						`${response.failureCount} notifications failed to send`,
					);
				}
				this.logger.info(
					`${response.successCount} notifications sent successfully`,
				);

				// this is for whatsapp 
				await this.whatsAppService.sendAlertTemplate(whatsAppMessages.join('\n'));

			} catch (error) {
				const errMsg = getTryCatchErrorStr(error);
				this.logger.error(`${fnName} : Notification sending failed : ${errMsg}`);
			}
		}
	}
}

