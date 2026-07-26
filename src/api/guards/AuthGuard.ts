import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { TokenExpiredError, verify } from 'jsonwebtoken';
import {
  IUserDirectory,
  USER_DIRECTORY,
  UserDirectoryError,
} from '../../infrastructure/http/abstraction/IUserDirectory';
import { ApiResponse } from '../../shared/http/ApiResponse';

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
 * service, and hangs the resolved id and profile off the request.
 *
 * The rejection bodies are reproduced exactly, quirks included: the missing/
 * malformed-header case carries `data: null`, the empty-token case is a bare
 * `{ message }` with no envelope, and every remaining case carries `data: []` —
 * so the frontend's refresh flow sees byte-for-byte what it saw before.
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
        throw this.envelope(
          HttpStatus.UNAUTHORIZED,
          'Access token expired or invalid',
        );
      }
      throw this.envelope(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'Failed to fetch user data',
      );
    }

    request.user = userId;
    return true;
  }

  private readBearerToken(request: AuthenticatedRequest): string {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // Legacy returns data: null for this branch specifically.
      throw new HttpException(
        new ApiResponse(
          HttpStatus.UNAUTHORIZED,
          null,
          'Access token missing or invalid.',
        ),
        HttpStatus.UNAUTHORIZED,
      );
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      // Legacy returns a bare object with no envelope for this branch.
      throw new HttpException(
        { message: 'Not authorized, access token missing' },
        HttpStatus.UNAUTHORIZED,
      );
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
        throw this.envelope(
          HttpStatus.UNAUTHORIZED,
          'Access token expired, please refresh token',
        );
      }
      throw this.envelope(
        HttpStatus.UNAUTHORIZED,
        'Not authorized, token invalid',
      );
    }
  }

  /** The legacy `data: []` envelope used by every branch except the two above. */
  private envelope(status: number, message: string): HttpException {
    return new HttpException(new ApiResponse(status, [], message), status);
  }
}
