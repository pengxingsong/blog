import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {
  CurrentUserPayload,
  JwtPayload,
} from './auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          const name = process.env.COOKIE_NAME ?? 'blog_token';
          const token = req?.cookies?.[name];
          return typeof token === 'string' ? token : null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET ?? 'change-me-in-local-dev',
    });
  }

  validate(payload: JwtPayload): CurrentUserPayload {
    return { userId: payload.sub, role: payload.role };
  }
}
