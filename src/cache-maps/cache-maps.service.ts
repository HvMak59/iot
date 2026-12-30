import { Injectable } from '@nestjs/common';
import { winstonServerLogger } from 'src/app_config/serverWinston.config';
import { AssetService } from 'src/asset/asset.service';

@Injectable()
export class CacheMappingService {

    private readonly logger = winstonServerLogger(CacheMappingService.name);
    private readonly fidOrgMap = new Map<string, string>();

    private readonly assetOrgMap = new Map<string, string>();
    private topicSubscribersMap = new Map<String, String>();

    private readonly orgIdByAssetId = new Map<string, string>();
    private readonly assetTypeIdByAssetId = new Map<string, string>();

    constructor(
        private readonly assetService: AssetService,
    ) { }

    async getAssetOrgMap(assetIds: string[]) {
        const result = new Map<string, string>();
        const missingAssetIds: string[] = [];

        for (const assetId of assetIds) {

            const orgId = this.assetOrgMap.get(assetId);

            if (orgId) {
                result.set(assetId, orgId);
            }
            else {
                missingAssetIds.push(assetId);
            }
        }
        if (missingAssetIds.length === 0) {
            return result;
        }
        else {
            const missingAssetOrgMap = await this.assetService.findAssetOrgIdMap(missingAssetIds);

            for (const [assetId, orgId] of missingAssetOrgMap) {
                this.assetOrgMap.set(assetId, orgId);
                result.set(assetId, orgId);
            }
            return result;
        }
    }

    async getOrSetOrgId(assetId: string) {
        if (this.assetOrgMap.has(assetId)) {
            return this.assetOrgMap.get(assetId);
        }
        else {
            const orgId = await this.assetService.findOrgId(assetId);

            if (orgId) {
                this.assetOrgMap.set(assetId, orgId);
                return orgId;
            }
            else {
                return;
            }
        }
    }

    setOrgIdToMap(assetId: string, orgId: string) {
        this.assetOrgMap.set(assetId, orgId);
    }

    deleteOrgFromMap(assetId: string) {
        this.assetOrgMap.delete(assetId);
    }




    setSubscriberToTopic(token: string, topic: string) {
        this.topicSubscribersMap.set(topic, token);
    }

    getSubscriberForTopic(topic: string) {
        return this.topicSubscribersMap.get(topic);
    }

    deleteSubscriberForTopic(topic: string) {
        return this.topicSubscribersMap.delete(topic);
    }

    hasSubscriberToTopic(topic: string) {
        return this.topicSubscribersMap.has(topic);
    }






    setFidOrg(fid: string, orgId: string) {
        this.fidOrgMap.set(fid, orgId);
    }

    getFidOrg(fid: string): string | undefined {
        return this.fidOrgMap.get(fid);
    }

    deleteFid(fid: string) {
        return this.fidOrgMap.delete(fid);
    }


    async getOrgIdByAssetId(csvAssetIDs: string) {
        const result = new Map<string, string>();
        const missingAssetIds: string[] = [];

        const assetIDs = csvAssetIDs.split(',').map((assetId) => assetId.trim());

        for (const assetId of assetIDs) {
            const orgId = this.orgIdByAssetId.get(assetId);

            if (orgId) {
                result.set(assetId, orgId);
            } else {
                missingAssetIds.push(assetId);
            }
        }
        if (missingAssetIds.length === 0) {
            return result;
        } else {
            const missingOrgIdByAssetId = await this.assetService.orgIDsByAssetID(
                missingAssetIds.join(','),
            );

            for (const [assetId, orgId] of missingOrgIdByAssetId) {
                this.orgIdByAssetId.set(assetId, orgId);
                result.set(assetId, orgId);
            }
            return result;
        }
    }

    async getAssetTypeIdByAssetId(csvAssetIDs: string) {
        const result = new Map<string, string>();
        const missingAssetIds: string[] = [];

        const assetIDs = csvAssetIDs.split(',').map((assetId) => assetId.trim());

        for (const assetId of assetIDs) {
            const assetTypeId = this.assetTypeIdByAssetId.get(assetId);

            if (assetTypeId) {
                result.set(assetId, assetTypeId);
            } else {
                missingAssetIds.push(assetId);
            }
        }
        if (missingAssetIds.length === 0) {
            return result;
        } else {
            const missingAssetTypeIdByAssetId =
                await this.assetService.getAssetTypesByAssetID(
                    missingAssetIds.join(','),
                );

            for (const [assetId, assetTypeId] of missingAssetTypeIdByAssetId) {
                this.assetTypeIdByAssetId.set(assetId, assetTypeId);
                result.set(assetId, assetTypeId);
            }
            return result;
        }
    }



    // async getVirtualDeviceIds(assetIds: string[]): Promise<Map<string, string>> {

    //     const result = new Map<string, string>();
    //     const missingAssetIds: string[] = [];

    //     for (const assetId of assetIds) {

    //         const virtualDeviceId =
    //             this.assetVirtualDeviceMap.get(assetId);

    //         if (virtualDeviceId !== undefined) {

    //             result.set(
    //                 assetId,
    //                 virtualDeviceId,
    //             );

    //         } else {
    //             missingAssetIds.push(assetId);
    //         }
    //     }

    //     if (missingAssetIds.length === 0) {
    //         return result;
    //     }

    //     const missingAssetVdMap = await this.assetService.findAssetVirtualDeviceIdMap(
    //         missingAssetIds,
    //     );

    //     for (const [assetId, virtualDeviceId] of missingAssetVdMap) {

    //         this.assetVirtualDeviceMap.set(assetId, virtualDeviceId);

    //         result.set(assetId, virtualDeviceId);
    //     }

    //     return result;
    // }

    // getVirtualDeviceId(assetId: string) {
    //     return this.assetVirtualDeviceMap.get(
    //         assetId,
    //     );
    // }

    // setVirtualDeviceId(assetId: string, virtualDeviceId: string) {
    //     this.assetVirtualDeviceMap.set(
    //         assetId,
    //         virtualDeviceId,
    //     );
    // }

    // deleteVirtualDevice(assetId: string) {
    //     this.assetVirtualDeviceMap.delete(
    //         assetId,
    //     );
    // }
}