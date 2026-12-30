// response.interceptor.ts
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Asset } from 'src/asset/entities/asset.entity';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const req = context.switchToHttp().getRequest(); // runs BEFORE handler
        console.log(req);
        console.log("before controller");
        return next.handle().pipe(
            map((data) => {
                // console.log('after controller', data);
                console.log('after controller');

                return data.map((d: Asset) => {
                    const { id, ...rest } = d
                    return id;
                })
                // return data;
            }
            ),
        );
    }
}