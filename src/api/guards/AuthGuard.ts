import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { TokenExpiredError, verify } from 'jsonwebtoken';
import {
  IUserDirectory,
  USER_DIRECTORY,
  UserDirectoryError,
} from '../../infrastructure/http/abstraction/IUserDirectory';

interface AccessTokenPayload {
  userId: number;
}

/** Request enriched with the authenticated identity, as the legacy `protect` did. */
export interface AuthenticatedRequest extends Request {
  user?: number;
  userData?: unknown;
}

/**
 * Bearer-token guard, a port of the feeds service's `protect` middleware: it
 * verifies the access token, confirms the user still exists via the users
 * service, and hangs the resolved id and profile off the request. Status codes
 * and messages are preserved so the frontend's refresh flow keeps working.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    @Inject(USER_DIRECTORY)
    private readonly userDirectory: IUserDirectory,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.readBearerToken(request);
    const userId = this.verifyToken(token);

    try {
      request.userData = await this.userDirectory.findByUserId(userId);
    } catch (error) {
      if (error instanceof UserDirectoryError && error.status === 401) {
        throw new UnauthorizedException('Access token expired or invalid');
      }
      throw new InternalServerErrorException('Failed to fetch user data');
    }

    request.user = userId;
    return true;
  }

  private readBearerToken(request: AuthenticatedRequest): string {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Access token missing or invalid.');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new UnauthorizedException('Not authorized, access token missing');
    }

    return token;
  }

  private verifyToken(token: string): number {
    try {
      const payload = verify(
        token,
        this.config.get<string>('JWT_ACCESS_SECRET', ''),
      ) as AccessTokenPayload;

      return payload.userId;
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw new UnauthorizedException(
          'Access token expired, please refresh token',
        );
      }
      throw new UnauthorizedException('Not authorized, token invalid');
    }
  }
}
