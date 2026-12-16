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
import { OrgService } from 'src/org/org.service';

@Injectable()
export class AlertEventsListener {
	constructor(
		private readonly assetService: AssetService,
		private readonly firebaseService: FirebaseService,
		private readonly cacheSrvcService: CacheMappingService,
		private readonly whatsAppService: WhatsAppService,
		private readonly emailService: EmailService,
		private readonly orgService: OrgService,
	) { }

	private readonly logger = winstonServerLogger(AlertEventsListener.name);


	private a = "THis is working";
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

	// 	const firebaseMessages: Message[] = [];

	// 	for (const [orgId, alerts] of alertsByOrgId.entries()) {

	// 		const dataAlerts = [];

	// 		for (const alert of alerts) {
	// 			const dataAlert = {
	// 				// id: alert.id,
	// 				id: new Alert(alert).getKey(),
	// 				asset: {
	// 					orgId,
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
	// 			console.log("dataalerts", dataAlerts);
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
	// 				alerts: JSON.stringify([...dataAlerts]),
	// 			},
	// 		});

	// 		if (firebaseMessages.length === 0) {
	// 			this.logger.info('No messages to send');
	// 			return;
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





	@OnEvent(CreatedAndClosedAlerts)
	async sendAlertNotificationToFirebase(alertsInput: Alert[]) {
		const fnName = this.sendAlertNotificationToFirebase.name;

		this.logger.debug(`${fnName} : Start`);

		if (!alertsInput.length) {
			this.logger.info(`${fnName} : No alerts to process`);
			return;
		}

		// 1. Group alerts by asset
		const alertsByAssetId = _.groupBy(
			alertsInput,
			(alert) => alert.assetId,
		);

		const assetIds = Object.keys(alertsByAssetId);

		// 2. Find actual organization of every asset
		const orgIdsByAssetIds =
			await this.assetService.findOrgIDsByCSVAssetIDs(
				assetIds.join(','),
			);

		// 3. Map destination organization -> alerts
		const alertsByOrgId = new Map<string, Alert[]>();

		for (const [assetId, alerts] of Object.entries(alertsByAssetId)) {
			const actualOrgId = orgIdsByAssetIds.get(assetId);

			if (!actualOrgId) {
				this.logger.warn(
					`${fnName} : No orgId found for assetId : ${assetId}`,
				);
				continue;
			}

			// Include the actual organization and all its ancestors
			const ancestorOrgIds = await this.orgService.findAscendentsOrgIDs(actualOrgId);

			console.log("ancestors: ", ancestorOrgIds);
			const destinationOrgIds = new Set([
				actualOrgId,
				...ancestorOrgIds,
			]);

			this.logger.debug(
				`${fnName} : Asset ${assetId} : Notification destinations : ${JSON.stringify([...destinationOrgIds])}`,
			);

			for (const destinationOrgId of destinationOrgIds) {
				const alertsForOrg =
					alertsByOrgId.get(destinationOrgId) || [];

				alertsForOrg.push(...alerts);
				alertsByOrgId.set(destinationOrgId, alertsForOrg);
			}

		}

		// 4. Build Firebase messages
		const firebaseMessages: Message[] = [];

		for (const [orgId, alerts] of alertsByOrgId.entries()) {

			const dataAlerts = [];

			for (const alert of alerts) {
				const dataAlert = {
					id: new Alert(alert).getKey(),
					asset: {
						orgId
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

				// Notification messages
				const status = alert.closeDateTime
					? 'closed'
					: 'created';

				const alertMsgDesc = alert.message ?? alert.id;

				firebaseMessages.push({
					topic: orgId,
					notification: {
						body: `Alert ${alertMsgDesc} ${status} on asset: ${alert.assetId}`,
					},
				});
			}

			console.log("dataAlerts: ", dataAlerts);

			// One data message per destination organization
			firebaseMessages.push({
				topic: orgId,
				data: {
					alerts: JSON.stringify(dataAlerts),
				},
			});
		}

		if (!firebaseMessages.length) {
			this.logger.info(`${fnName} : No messages to send`);
			return;
		}

		try {
			const response =
				await this.firebaseService.sendNotificationToTopic(firebaseMessages);

			this.logger.info(
				`${fnName} : Firebase batch sent : Success ${response.successCount}, Failure ${response.failureCount}`,
			);

			if (response.failureCount > 0) {
				this.logger.error(
					`${fnName} : ${response.failureCount} notifications failed`,
				);
			}
		} catch (error) {
			this.logger.error(
				`${fnName} : Firebase notification failed : ${getTryCatchErrorStr(error)}`,
			);
		}

		this.logger.debug(`${fnName} : End`);
	}


}













// import { Injectable } from '@nestjs/common';
// import { OnEvent } from '@nestjs/event-emitter';
// import * as _ from 'lodash';
// import { AssetService } from 'src/asset/asset.service';
// import { OrgService } from 'src/org/org.service';
// import { FirebaseService } from 'src/firebase/firebase.service';
// import { EmailService } from 'src/email/email.service';
// import { Alert } from 'src/alert/entities/alert.entity';
// import { Message } from 'firebase-admin/messaging';
// import { winstonServerLogger } from 'src/app_config/serverWinston.config';
// import { CacheMappingService } from 'src/cache-maps/cache-maps.service';
// import { CreatedAndClosedAlerts } from 'src/app_config/constants';
// import { getTryCatchErrorStr } from 'src/utils/others';
// import { WhatsAppService } from 'src/whatsapp/whatsapp.service';

// // FCM data payload limit is ~4096 bytes; keep headroom.
// const FCM_DATA_MAX_BYTES = 3500;
// const ORG_TOPICS_CACHE_TTL_MS = 5 * 60 * 1000;

// interface TopicAlertItem {
// 	payload: Record<string, unknown>;
// 	body: string;
// }

// @Injectable()
// export class AlertEventsListener {
// 	private readonly logger = winstonServerLogger(AlertEventsListener.name);

// 	// orgId -> [orgId, ...ascendant ids]
// 	private readonly orgTopicsCache = new Map<
// 		string,
// 		{ topics: string[]; expiresAt: number }
// 	>();

// 	constructor(
// 		private readonly assetService: AssetService,
// 		private readonly orgService: OrgService,
// 		private readonly firebaseService: FirebaseService,
// 		private readonly cacheSrvcService: CacheMappingService,
// 		private readonly whatsAppService: WhatsAppService,
// 		private readonly emailService: EmailService,
// 	) { }

// 	@OnEvent(CreatedAndClosedAlerts)
// 	async sendAlertNotificationToFirebase(alertsInput: Alert[]) {
// 		const fnName = this.sendAlertNotificationToFirebase.name;
// 		this.logger.debug(`${fnName} : Start`);

// 		try {
// 			if (!alertsInput?.length) {
// 				this.logger.info(`${fnName} : No alerts received`);
// 				return;
// 			}

// 			this.logger.info(
// 				`${fnName} : Received number of alerts : ${alertsInput.length}`,
// 			);

// 			const alertsByAssetId = _.groupBy(alertsInput, (a) => a.assetId);

// 			const orgIdsByAssetIds =
// 				await this.assetService.findOrgIDsByCSVAssetIDs(
// 					Object.keys(alertsByAssetId).join(','),
// 				);

// 			// topic (org or ascendant) -> alerts that should reach it
// 			const alertsByTopic = new Map<string, TopicAlertItem[]>();

// 			for (const [assetId, alerts] of Object.entries(alertsByAssetId)) {
// 				const orgId = orgIdsByAssetIds.get(assetId);

// 				if (!orgId) {
// 					this.logger.warn(
// 						`${fnName} : No orgId found for assetId : ${assetId}`,
// 					);
// 					continue;
// 				}

// 				const topics = await this.getTopicsForOrg(orgId);

// 				for (const alert of alerts) {
// 					const item = this.buildTopicAlertItem(alert, orgId);

// 					for (const topic of topics) {
// 						const list = alertsByTopic.get(topic);
// 						if (list) {
// 							list.push(item);
// 						} else {
// 							alertsByTopic.set(topic, [item]);
// 						}
// 					}
// 				}
// 			}

// 			const firebaseMessages: Message[] = [];

// 			for (const [topic, items] of alertsByTopic.entries()) {
// 				for (const { body } of items) {
// 					firebaseMessages.push({ topic, notification: { body } });
// 				}

// 				for (const chunk of this.chunkBySize(
// 					items.map((i) => i.payload),
// 				)) {
// 					firebaseMessages.push({
// 						topic,
// 						data: { alerts: JSON.stringify(chunk) },
// 					});
// 				}
// 			}

// 			if (firebaseMessages.length === 0) {
// 				this.logger.info(`${fnName} : No messages to send`);
// 				return;
// 			}

// 			this.logger.info(
// 				`${fnName} : Sending ${firebaseMessages.length} messages to ${alertsByTopic.size} topics`,
// 			);

// 			const response =
// 				await this.firebaseService.sendNotificationToTopic(
// 					firebaseMessages,
// 				);

// 			if (response.failureCount > 0) {
// 				this.logger.error(
// 					`${fnName} : ${response.failureCount} notifications failed to send`,
// 				);
// 				response.responses.forEach((r, i) => {
// 					if (!r.success) {
// 						this.logger.error(
// 							`${fnName} : message ${i} : ${r.error?.code} : ${r.error?.message}`,
// 						);
// 					}
// 				});
// 			}

// 			this.logger.info(
// 				`${fnName} : ${response.successCount} notifications sent successfully`,
// 			);
// 		} catch (error) {
// 			this.logger.error(
// 				`${fnName} : Notification sending failed : ${getTryCatchErrorStr(error)}`,
// 			);
// 		} finally {
// 			this.logger.debug(`${fnName} : End`);
// 		}
// 	}

// 	private buildTopicAlertItem(alert: Alert, orgId: string): TopicAlertItem {
// 		const status = alert.closeDateTime ? 'closed' : 'created';
// 		const alertMsgDesc = alert.message ?? alert.id;

// 		return {
// 			payload: {
// 				id: new Alert(alert).getKey(),
// 				asset: { orgId }, // the alert's own org, not the topic's
// 				assetId: alert.assetId,
// 				deviceId: alert.deviceId,
// 				virtualDeviceId: alert.virtualDeviceId,
// 				alertId: alert.alertId,
// 				message: alert.message,
// 				openDateTime: alert.openDateTime,
// 				closeDateTime: alert.closeDateTime,
// 			},
// 			body: `Alert ${alertMsgDesc} ${status} on asset: ${alert.assetId}`,
// 		};
// 	}

// 	/** The org itself + all its ascendants (cached, falls back to own org). */
// 	private async getTopicsForOrg(orgId: string): Promise<string[]> {
// 		const fnName = this.getTopicsForOrg.name;
// 		const cached = this.orgTopicsCache.get(orgId);

// 		if (cached && cached.expiresAt > Date.now()) {
// 			return cached.topics;
// 		}

// 		try {
// 			const ascendantIds =
// 				await this.orgService.findAscendentsOrgIDs(orgId);
// 			const topics = [...new Set([orgId, ...ascendantIds])];

// 			this.orgTopicsCache.set(orgId, {
// 				topics,
// 				expiresAt: Date.now() + ORG_TOPICS_CACHE_TTL_MS,
// 			});

// 			return topics;
// 		} catch (error) {
// 			this.logger.error(
// 				`${fnName} : Failed to resolve ascendants for orgId : ${orgId} : ${getTryCatchErrorStr(error)}`,
// 			);
// 			return [orgId]; // fallback, not cached
// 		}
// 	}

// 	private chunkBySize(
// 		payloads: Record<string, unknown>[],
// 		maxBytes = FCM_DATA_MAX_BYTES,
// 	): Record<string, unknown>[][] {
// 		const chunks: Record<string, unknown>[][] = [];
// 		let current: Record<string, unknown>[] = [];

// 		for (const payload of payloads) {
// 			const candidate = [...current, payload];

// 			if (
// 				current.length > 0 &&
// 				Buffer.byteLength(JSON.stringify(candidate), 'utf8') > maxBytes
// 			) {
// 				chunks.push(current);
// 				current = [payload];
// 			} else {
// 				current = candidate;
// 			}
// 		}

// 		if (current.length > 0) chunks.push(current);
// 		return chunks;
// 	}
// }





const g = 3;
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