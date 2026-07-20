import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../shared/errors/DomainError';
import { NotFoundError } from '../../shared/errors/NotFoundError';

@Catch(DomainError, NotFoundError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainError | NotFoundError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status =
      exception instanceof NotFoundError
        ? HttpStatus.NOT_FOUND
        : HttpStatus.BAD_REQUEST;

    response.status(status).json({
      statusCode: status,
      message: exception.message,
      error: exception.name,
    });
  }
}
