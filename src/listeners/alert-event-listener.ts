// import { Injectable } from '@nestjs/common';
// import { OnEvent } from '@nestjs/event-emitter';
// import { Alert } from 'src/alert/entities/alert.entity';
// import { AssetService } from 'src/asset/asset.service';
// import { FirebaseService } from 'src/firebase/firebase.service';
// import { Message } from 'firebase-admin/messaging';
// import _ from 'lodash';
// import { winstonServerLogger } from 'src/app_config/serverWinston.config';
// import { CreatedAndClosedAlerts } from 'src/app_config/constants';
// import { getTryCatchErrorStr } from 'src/utils/others';
// import { EventInstanceService } from 'src/event-instance/event-instance.service';
// import { WhatsAppService } from 'src/whatsapp/whatsapp.service';

// @Injectable()
// export class AlertEventsListener {
//     constructor(
//         private readonly assetService: AssetService,
//         private readonly firebaseService: FirebaseService,
//         private readonly eventInstanceService: EventInstanceService,
//         private readonly whatsAppService: WhatsAppService
//     ) { }

//     private readonly logger = winstonServerLogger(AlertEventsListener.name);

//     private readonly orgIdByAssetId = new Map<string, string>();

//     @OnEvent(CreatedAndClosedAlerts)
//     async sendAlertNotificationToFirebase(
//         alertsInput: Alert[] /* ,
//     status: AlertStatus, */,
//     ) {
//         console.log("here")
//         const fnName = this.sendAlertNotificationToFirebase.name;
//         const groupedByAsset: Record<string, Alert[]> = {};
//         const assetIdsWithMissingOrgIds = new Set<string>();

//         this.logger.debug(`${fnName} : Start`);

//         this.logger.debug(
//             `${fnName} Received number of alerts : ${alertsInput.length}`,
//         );

//         for (const alert of alertsInput) {
//             this.logger.debug(`${fnName} : Processing alert ID : ${alert.alertId}`);
//             const assetId = alert.assetId;
//             if (_.isEmpty(groupedByAsset[assetId])) {
//                 this.logger.debug(
//                     `${fnName} : Grouped by asset for asset id ${assetId} is empty`,
//                 );
//                 groupedByAsset[assetId] = [];
//             }
//             groupedByAsset[assetId].push(alert);
//             this.logger.debug(
//                 `${fnName} : Grouped by asset for asset id ${assetId} length : ${groupedByAsset[assetId].length}`,
//             );

//             const cachedOrgId = this.orgIdByAssetId.get(assetId);

//             if (_.isNil(cachedOrgId)) {
//                 assetIdsWithMissingOrgIds.add(assetId);
//             }
//         }

//         const csvAssetIDsWithMissingOrgIDs = Array.from(
//             assetIdsWithMissingOrgIds,
//         ).join(',');
//         this.logger.debug(
//             `${fnName} : csvAssetIDsWithMissingOrgIDs : ${csvAssetIDsWithMissingOrgIDs}`,
//         );
//         // parentOrg will be handled in that hierarchy function
//         const newOrgIdsByAssetIds = await this.assetService.findOrgIDsByCSVAssetIDs(
//             csvAssetIDsWithMissingOrgIDs,
//         );

//         this.logger.debug(
//             `${fnName} : New org id length : ${newOrgIdsByAssetIds.size}`,
//         );
//         // this service is available at the end of this code(commented code)

//         const alertsByOrgId = new Map<string, Alert[]>();

//         for (const [assetId, alerts] of Object.entries(groupedByAsset)) {
//             const orgId =
//                 this.orgIdByAssetId.get(assetId) ?? newOrgIdsByAssetIds.get(assetId);

//             this.logger.debug(`Org id for asset ${assetId} : ${orgId}`);

//             if (orgId == undefined) {
//                 this.logger.error(`No org found for asset ${assetId}`);
//                 continue;
//             }

//             this.orgIdByAssetId.set(assetId, orgId);

//             const alertsForAnOrgId = alertsByOrgId.get(orgId) || [];
//             alertsForAnOrgId.push(...alerts);

//             alertsByOrgId.set(orgId, alertsForAnOrgId);
//         }

//         const messages: Message[] = [];
//         const whatsAppMessages: string[] = [];


//         for (const [orgId, alerts] of alertsByOrgId.entries()) {
//             const dataAlerts = [];
//             for (const alert of alerts) {
//                 const dataAlert = {
//                     id: alert.id,
//                     // orgId: alert.asset.orgId,
//                     orgId,
//                     assetId: alert.assetId,
//                     deviceId: alert.deviceId,
//                     virtualDeviceId: alert.virtualDeviceId,
//                     alertId: alert.alertId,
//                     message: alert.message,
//                     openDateTime: alert.openDateTime,
//                     closeDateTime: alert.closeDateTime,
//                 };
//                 dataAlerts.push(dataAlert);
//                 const alertBodyStatus = alert.closeDateTime ? 'closed' : 'created';
//                 const alertMsgDesc = alert.message ?? alert.id;
//                 const alertMsg = `Alert ${alertMsgDesc} ${alertBodyStatus} on asset: ${alert.assetId}`;
//                 messages.push({
//                     topic: orgId,
//                     notification: {
//                         //title: status,
//                         body: alertMsg,
//                     },
//                 });

//                 whatsAppMessages.push(alertMsg);
//             }
//             console.log("dataalerts", dataAlerts);
//             this.logger.debug(
//                 `${fnName} : Org id : ${orgId} : No of Notification Alerts to be sent : ${messages.length}`,
//             );
//             messages.push({
//                 topic: orgId,
//                 data: {
//                     //status,
//                     alerts: JSON.stringify([...dataAlerts]),
//                 },
//             });
//             this.logger.debug(
//                 `${fnName} : Org id : ${orgId} : Data alerts are : ${JSON.stringify([
//                     ...dataAlerts,
//                 ])}`,
//             );
//             this.logger.debug(
//                 `${fnName} : Org id : ${orgId} : No of Data Alerts to be sent : ${dataAlerts.length}`,
//             );
//         }

//         if (messages.length === 0) {
//             this.logger.debug('No messages to send');
//             return;
//         }

//         try {
//             const response = await this.firebaseService.sendNotificationToTopic(messages);
//             this.logger.debug(
//                 `${fnName} : Firebase response : ${JSON.stringify(response)}`,
//             );
//             if (response.failureCount > 0) {
//                 this.logger.error(
//                     `${response.failureCount} notifications failed to send`,
//                 );
//             }
//             this.logger.debug(
//                 `${response.successCount} notifications sent successfully`,
//             );

//             // this is for whatsapp 
//             await this.whatsAppService.sendMessageToWp(whatsAppMessages.join('\n'),
//             );

//         } catch (error) {
//             const errMsg = getTryCatchErrorStr(error);
//             this.logger.error('Notification sending failed', error);
//         }
//     }


//     // @OnEvent(CreatedAndClosedAlerts)
//     async createOrCloseEventInstance(alerts: Alert[]) {
//         await this.eventInstanceService.createOrCloseInstnceFromAlert(alerts)
//     }

//     /* @OnEvent('alert.created')
//     async handleCreated(alerts: Alert[]) {
//       this.logger.debug('in created listener');

//       await this.sendAlertNotificationToFirebase(alerts, AlertStatus.created);
//     }

//     @OnEvent('alert.incremented')
//     async handleIncremented(alerts: Alert[]) {
//       this.logger.debug('in incremented listener');

//       await this.sendAlertNotificationToFirebase(alerts, AlertStatus.incremented);
//     }

//     @OnEvent('alert.closed')
//     async handleClosed(alerts: Alert[]) {
//       this.logger.debug('in closed listener');

//       await this.sendAlertNotificationToFirebase(alerts, AlertStatus.closed);
//     } */
// }

//  async findAssetOrgIdMap(assetIds: string[]) {

//     const assets = await this.repo.find({
//         select: {
//             id: true,
//             orgId: true,
//         },
//         where: {
//             id: In(assetIds),
//         },
//     });

//     return new Map(
//         assets.map(asset => [asset.id, asset.orgId]),
//     );
// }




import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import * as _ from 'lodash';
import { AssetService } from 'src/asset/asset.service';
import { FirebaseService } from 'src/firebase/firebase.service';
import { EmailService } from 'src/email/email.service';
import { Alert } from 'src/alert/entities/alert.entity';
import { Message } from 'firebase-admin/messaging';
import { winstonServerLogger } from 'src/app_config/serverWinston.config';
import { CacheMappingService } from 'src/cache-maps/cache-maps.service';
import { CreatedAndClosedAlerts } from 'src/app_config/constants';
import { getTryCatchErrorStr } from 'src/utils/others';
import { WhatsAppService } from 'src/whatsapp/whatsapp.service';

@Injectable()
export class AlertEventsListener {
	constructor(
		private readonly assetService: AssetService,
		private readonly firebaseService: FirebaseService,
		private readonly cacheSrvcService: CacheMappingService,
		private readonly whatsAppService: WhatsAppService,
		private readonly emailService: EmailService,
	) { }

	private readonly logger = winstonServerLogger(AlertEventsListener.name);


	private a = 5;
	@OnEvent(CreatedAndClosedAlerts)
	async sendAlertNotificationToFirebase(alertsInput: Alert[]) {
		const fnName = this.sendAlertNotificationToFirebase.name;

		this.logger.debug(`${fnName} : Start`);
		this.logger.info(
			`${fnName} Received number of alerts : ${alertsInput.length}`,
		);

		const alertsByAssetId = _.groupBy(
			alertsInput,
			(alert) => alert.assetId,
		);

		const assetIds = Object.keys(alertsByAssetId);

		const orgIdsByAssetIds =
			await this.assetService.findOrgIDsByCSVAssetIDs(
				assetIds.join(','),
			);

		const alertsByOrgId = new Map<string, Alert[]>();

		for (const [assetId, alerts] of Object.entries(alertsByAssetId)) {
			const orgId = orgIdsByAssetIds.get(assetId);

			if (!orgId) {
				this.logger.warn(
					`${fnName} : No orgId found for assetId : ${assetId}`,
				);
				continue;
			}

			const alertsForOrg = alertsByOrgId.get(orgId) || [];
			alertsForOrg.push(...alerts);
			alertsByOrgId.set(orgId, alertsForOrg);
		}

		const firebaseMessages: Message[] = [];

		for (const [orgId, alerts] of alertsByOrgId.entries()) {

			const dataAlerts = [];

			for (const alert of alerts) {
				const dataAlert = {
					// id: alert.id,
					id: new Alert(alert).getKey(),
					asset: {
						orgId,
					},
					assetId: alert.assetId,
					deviceId: alert.deviceId,
					virtualDeviceId: alert.virtualDeviceId,
					alertId: alert.alertId,
					message: alert.message,
					openDateTime: alert.openDateTime,
					closeDateTime: alert.closeDateTime,
				};

				dataAlerts.push(dataAlert);
				console.log("dataalerts", dataAlerts);
				const status = alert.closeDateTime
					? 'closed'
					: 'created';

				const alertMsgDesc = alert.message ?? alert.id;

				const alertMsg =
					`Alert ${alertMsgDesc} ${status} on asset: ${alert.assetId}`;

				// Firebase
				firebaseMessages.push({
					topic: orgId,
					notification: {
						body: alertMsg,
					},
				});
			}

			// Firebase data message
			firebaseMessages.push({
				topic: orgId,
				data: {
					alerts: JSON.stringify(dataAlerts),
				},
			});

			if (firebaseMessages.length === 0) {
				this.logger.info('No messages to send');
				return;
			}

			try {
				const response =
					await this.firebaseService.sendNotificationToTopic(
						firebaseMessages,
					);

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
			} catch (error) {
				const errMsg = getTryCatchErrorStr(error);

				this.logger.error(
					`${fnName} : Notification sending failed : ${errMsg}`,
				);
			}
		}

	}

}









// @OnEvent(CreatedAndClosedAlerts)
// async sendAlertNotificationToFirebase(alertsInput: Alert[]) {
// 	const fnName = this.sendAlertNotificationToFirebase.name;

// 	this.logger.debug(`${fnName} : Start`);
// 	this.logger.info(
// 		`${fnName} Received number of alerts : ${alertsInput.length}`,
// 	);

// 	const alertsByAssetId = _.groupBy(
// 		alertsInput,
// 		(alert) => alert.assetId,
// 	);

// 	const assetIds = Object.keys(alertsByAssetId);

// 	const orgIdsByAssetIds =
// 		await this.assetService.findOrgIDsByCSVAssetIDs(
// 			assetIds.join(','),
// 		);

// 	const alertsByOrgId = new Map<string, Alert[]>();

// 	for (const [assetId, alerts] of Object.entries(alertsByAssetId)) {
// 		const orgId = orgIdsByAssetIds.get(assetId);

// 		if (!orgId) {
// 			this.logger.warn(
// 				`${fnName} : No orgId found for assetId : ${assetId}`,
// 			);
// 			continue;
// 		}

// 		const alertsForOrg = alertsByOrgId.get(orgId) || [];
// 		alertsForOrg.push(...alerts);
// 		alertsByOrgId.set(orgId, alertsForOrg);
// 	}

// 	const alertsByRecipientOrgId = new Map<
// 		string,
// 		{ alert: Alert; assetOrgId: string }[]
// 	>();

// 	for (const [assetOrgId, alerts] of alertsByOrgId.entries()) {
// 		const ancestorOrgIds =
// 			await this.orgService.findAncestorOrgIds(assetOrgId);

// 		if (ancestorOrgIds.length === 0) {
// 			this.logger.warn(
// 				`${fnName} : No organization hierarchy found for orgId : ${assetOrgId}`,
// 			);
// 			continue;
// 		}

// 		for (const recipientOrgId of ancestorOrgIds) {
// 			const alertsForRecipient =
// 				alertsByRecipientOrgId.get(recipientOrgId) || [];

// 			alertsForRecipient.push(
// 				...alerts.map((alert) => ({
// 					alert,
// 					assetOrgId,
// 				})),
// 			);

// 			alertsByRecipientOrgId.set(
// 				recipientOrgId,
// 				alertsForRecipient,
// 			);
// 		}
// 	}

// 	for (const [orgId, recipientAlerts] of alertsByRecipientOrgId.entries()) {
// 		const firebaseMessages: Message[] = [];
// 		const dataAlerts = [];

// 		for (const { alert, assetOrgId } of recipientAlerts) {
// 			const dataAlert = {
// 				// id: alert.id,
// 				id: new Alert(alert).getKey(),
// 				asset: {
// 					orgId: assetOrgId,
// 				},
// 				assetId: alert.assetId,
// 				deviceId: alert.deviceId,
// 				virtualDeviceId: alert.virtualDeviceId,
// 				alertId: alert.alertId,
// 				message: alert.message,
// 				openDateTime: alert.openDateTime,
// 				closeDateTime: alert.closeDateTime,
// 			};

// 			dataAlerts.push(dataAlert);

// 			const status = alert.closeDateTime
// 				? 'closed'
// 				: 'created';

// 			const alertMsgDesc = alert.message ?? alert.id;

// 			const alertMsg =
// 				`Alert ${alertMsgDesc} ${status} on asset: ${alert.assetId}`;

// 			// Firebase
// 			firebaseMessages.push({
// 				topic: orgId,
// 				notification: {
// 					body: alertMsg,
// 				},
// 			});
// 		}

// 		// Firebase data message
// 		firebaseMessages.push({
// 			topic: orgId,
// 			data: {
// 				alerts: JSON.stringify(dataAlerts),
// 			},
// 		});

// 		if (firebaseMessages.length === 0) {
// 			this.logger.info('No messages to send');
// 			continue;
// 		}

// 		try {
// 			const response =
// 				await this.firebaseService.sendNotificationToTopic(
// 					firebaseMessages,
// 				);

// 			this.logger.debug(
// 				`${fnName} : Firebase response : ${JSON.stringify(response)}`,
// 			);

// 			if (response.failureCount > 0) {
// 				this.logger.error(
// 					`${response.failureCount} notifications failed to send`,
// 				);
// 			}

// 			this.logger.info(
// 				`${response.successCount} notifications sent successfully`,
// 			);
// 		} catch (error) {
// 			const errMsg = getTryCatchErrorStr(error);

// 			this.logger.error(
// 				`${fnName} : Notification sending failed : ${errMsg}`,
// 			);
// 		}
// 	}
// }