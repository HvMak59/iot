
import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

@Injectable()
export class DateToEpochInterceptor implements NestInterceptor {
    private convertDates(value: any): any {
        if (value instanceof Date) {
            return value.getTime();
        }

        if (Array.isArray(value)) {
            return value.map((item) => this.convertDates(item));
        }

        if (value !== null && typeof value === 'object') {
            const convertedObject: any = {};

            for (const key of Object.keys(value)) {
                convertedObject[key] = this.convertDates(value[key]);
            }

            return convertedObject;
        }

        return value;
    }

    intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Observable<any> {
        return next.handle().pipe(
            map((data) => this.convertDates(data)),
        );
    }
}   
