import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from './public_route';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    console.log("auth guard");
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      console.log("here")
      return true;
    }
    return super.canActivate(context);
  }


  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      console.log('JWT failed:', info?.message, err?.message);
      throw err || new UnauthorizedException(info?.message);
    }
    return user;
  }

}
