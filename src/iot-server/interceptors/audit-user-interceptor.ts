import { CallHandler, ExecutionContext, Injectable, NestInterceptor, UnauthorizedException } from "@nestjs/common";
import { Observable } from "rxjs";
import { USER_NOT_IN_REQUEST_HEADER } from "src/app_config/constants";

@Injectable()
export class AuditUserInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const req = context.switchToHttp().getRequest();

        const userId = req.user?.userId;

        if (!userId) {
            throw new UnauthorizedException(USER_NOT_IN_REQUEST_HEADER);
        }

        if (req.body) {
            if (req.method === 'POST') req.body.createdBy = userId;
            if (req.method === 'PATCH' || req.method === 'PUT') req.body.updatedBy = userId;
        }

        return next.handle();
    }
}


