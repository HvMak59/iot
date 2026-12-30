import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { Alert } from 'src/alert/entities/alert.entity';
import { AssetService } from 'src/asset/asset.service';
import { AlertStatus } from 'src/utils/enums';

@Injectable()
export class WhatsAppService {
    // private accessToken = 'EAF3dzlLhJ2cBRAwKy6cHNQIP2YqtgR5ujbyXe3hcAKJeqExlhgiR1ZBJmD2nOtaKVhy4eHYMjCk1bNSaaQZAqX4zoPAOWkYap77BbzsoiLDIks7yEMSxYQlQsWZAA2QTeKHGzhXFd5mZCCkFesanxFCmRuyV0TqnvAZCsIm5UxyOZBJTtqWdwAZA0XYmphwRAZDZD';
    // private phoneNumberId = '1045396935323347';

    private accessToken = 'EAAXHCHIlwyMBSoZCP69ZBoZA6fe44e8jxhQlfgUoA5nuittgXdGaeST3kFYr3UnZBt3WMLelygjnn0PXJxfoz26jQ8pW7FotBT9OvrSj2ncMR9DPjzRENPNXWZCNG6XUTVXh0k5GOkzNh9gKLLf4iOvjIr1ZBx4xSr9dGoqmD2l6nP9n7VZBXlrj6taMG6rrwZDZD';
    private phoneNumberId = '1372905915906201';

    constructor(
        private httpService: HttpService,
        private assetService: AssetService,
    ) { }

    private buildAlertsText(alerts: Alert[]): string {
        if (!alerts || alerts.length === 0) {
            return 'No alerts';
        }

        return alerts
            .map((alert, index) => {
                const alertId = alert.alertId;
                const sourceAttribute = alert.sourceAttribute;
                const assetId = alert.assetId;
                const alertMsg = alert.message;

                return `${index + 1}. ${alertId} - ${alertMsg}`;
            })
            .join(', ')
    }

    async sendMessage(to: string, status: AlertStatus, alerts: Alert[]) {
        // const url = `https://graph.facebook.com/v23.0/${this.phoneNumberId}/messages`;
        const url = `https://graph.facebook.com/v25.0/${this.phoneNumberId}/messages`;

        // Convert alerts array -> string because WhatsApp template requires text instead of array
        const alertsText = this.buildAlertsText(alerts);

        const phoneNumber = await this.assetService.findPhoneNumber('asset2');

        const payload = {
            messaging_product: 'whatsapp',
            to: '916353921545',
            // to: phoneNumber,
            // to, 
            type: 'template',
            template: {
                name: 'alert_triggered',
                language: {
                    code: 'en',
                },
                components: [
                    {
                        type: 'body',
                        parameters: [
                            {
                                type: 'text',
                                parameter_name: 'alerts',
                                text: alertsText,
                            },
                            {
                                type: 'text',
                                parameter_name: 'status',
                                text: status,
                            },
                        ],
                    },
                ],
            },
        };

        // for first demo msg 
        // const payload = {
        //     messaging_product: 'whatsapp',
        //     to: '916353921545',
        //     type: 'template',
        //     template: {
        //         name: 'hello_world',
        //         language: {
        //             code: 'en_US',
        //         },
        //     },
        // };

        try {
            const response = await firstValueFrom(
                this.httpService.post(url, payload, {
                    headers: {
                        Authorization: `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }),
            );
            return response.data;
        }

        catch (error) {
            console.error('Error sending WhatsApp message:', error.response?.data || error.message);
            throw error;
        }
    }



    async sendMessageToWpWorking(messages: string) {
        console.log("In wp");
        const url = `https://graph.facebook.com/v23.0/${this.phoneNumberId}/messages`;

        const phoneNumber = await this.assetService.findPhoneNumber('asset2');

        console.log(messages);
        // 
        const payload = {
            messaging_product: 'whatsapp',
            to: '916353921545',
            // to: phoneNumber,
            // to, 
            type: 'template',
            template: {
                name: 'alert_triggered',
                language: {
                    code: 'en',
                },
                components: [
                    {
                        type: 'body',
                        parameters: [
                            {
                                type: 'text',
                                parameter_name: 'alerts',
                                text: messages,
                            },
                            {
                                type: 'text',
                                parameter_name: 'status',
                                text: 'status',
                            },
                        ],
                    },
                ],
            },
        };

        try {
            const response = await firstValueFrom(
                this.httpService.post(url, payload, {
                    headers: {
                        Authorization: `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }),
            );
            return response.data;
        }

        catch (error) {
            console.error('Error sending WhatsApp message:', error.response?.data || error.message);
            throw error;
        }
    }


    async sendMessageToWp(
        phoneNumber: string,
        messages: string,
        status: string,
    ) {
        console.log("in wp");
        // const url = `https://graph.facebook.com/v23.0/${this.phoneNumberId}/messages`;
        const url = ` https://graph.facebook.com/v25.0/1372905915906201/messages`;

        const payload = {
            messaging_product: 'whatsapp',
            to: phoneNumber,
            type: 'template',
            // messages: 'hello',
            // template: {
            //     name: 'hello_world',
            //     language: {
            //         code: 'en',
            //     },
            // }
            template: {
                name: 'alert_triggered',
                language: {
                    code: 'en',
                },
                components: [
                    {
                        type: 'body',
                        parameters: [
                            {
                                type: 'text',
                                parameter_name: 'alerts',
                                text: messages,
                            },
                            {
                                type: 'text',
                                parameter_name: 'status',
                                text: status,
                            },
                        ],
                    },
                ],
            },
        };

        try {
            const response = await firstValueFrom(
                this.httpService.post(url, payload, {
                    headers: {
                        Authorization: `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }),
            );

            console.log("wp sent successfully")
            console.log('WP RESPONSE:', JSON.stringify(response.data, null, 2));
            console.log('WP STATUS:', response.status);

            return response.data;

        } catch (error) {
            console.error(
                'Error sending WhatsApp message:',
                error.response?.data || error.message,
            );

            throw error;
        }
    }



    // async sendAlertTemplate(phoneNumber: string, alertText?: string) {
    async sendAlertTemplate(alertText: string) {
        const url = `https://graph.facebook.com/v25.0/${this.phoneNumberId}/messages`;

        const payload = {
            messaging_product: 'whatsapp',
            // to: phoneNumber,
            to: '916353921545',
            type: 'template',
            template: {
                name: 'alert_triggered',
                language: { code: 'en' },
                components: [
                    {
                        type: 'body',
                        parameters: [
                            {
                                type: 'text',
                                parameter_name: 'alerts', // must match {{alerts}} in template
                                // text: alertText,
                                // text: 'this is first alert',
                                text: alertText,
                            },
                        ],
                    },
                ],
            },
        };

        try {
            const response = await firstValueFrom(
                this.httpService.post(url, payload, {
                    headers: {
                        Authorization: `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }),
            );

            console.log(`WA sent: ${JSON.stringify(response.data)}`);
            return response.data;
        } catch (error: any) {

            throw error;
        }
    }
}


