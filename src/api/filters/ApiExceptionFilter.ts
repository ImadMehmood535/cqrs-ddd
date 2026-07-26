import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  PayloadTooLargeException,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../shared/errors/DomainError';
import { NotFoundError } from '../../shared/errors/NotFoundError';
import { UnsupportedFileError } from '../../shared/errors/UnsupportedFileError';
import { ApiResponse } from '../../shared/http/ApiResponse';

const GENERIC_ERROR_MESSAGE = 'An error occurred. Please try again.';
const OVERSIZED_FILE_MESSAGE =
  'File size too large. Maximum size allowed is 250MB.';
const UNSUPPORTED_FILE_MESSAGE = 'Unsupported file format';

/** How an exception is rendered: the HTTP status, and the envelope it carries. */
interface Rendered {
  httpStatus: number;
  body: ApiResponse<null>;
}

/**
 * Turns thrown errors into the `ApiResponse` envelope the events API has always
 * returned. Status codes match the legacy feeds service exactly, including its
 * two quirks: validation failures answer 403 (not 400), and rejected uploads
 * answer HTTP 200 while carrying `statusCode: 403` in the body.
 */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const { httpStatus, body } = this.render(exception);

    response.status(httpStatus).json(body);
  }

  private render(exception: unknown): Rendered {
    // Business validation. The legacy service answers 403 for these.
    if (exception instanceof DomainError) {
      return {
        httpStatus: HttpStatus.FORBIDDEN,
        body: new ApiResponse(HttpStatus.FORBIDDEN, null, exception.message),
      };
    }

    if (exception instanceof NotFoundError) {
      return {
        httpStatus: HttpStatus.NOT_FOUND,
        body: new ApiResponse(HttpStatus.NOT_FOUND, null, exception.message),
      };
    }

    // Rejected uploads answer HTTP 200 with a 403 body, mirroring the legacy
    // multer error handler.
    if (exception instanceof UnsupportedFileError) {
      return this.rejectedUpload(UNSUPPORTED_FILE_MESSAGE);
    }
    if (exception instanceof PayloadTooLargeException) {
      return this.rejectedUpload(OVERSIZED_FILE_MESSAGE);
    }

    // Any other framework exception (e.g. request validation) keeps its status.
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      return {
        httpStatus: status,
        body: new ApiResponse(status, null, exception.message),
      };
    }

    // Anything unforeseen becomes the generic 500 the legacy handlers returned.
    return {
      httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
      body: new ApiResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        GENERIC_ERROR_MESSAGE,
      ),
    };
  }

  private rejectedUpload(message: string): Rendered {
    return {
      httpStatus: HttpStatus.OK,
      body: new ApiResponse(HttpStatus.FORBIDDEN, null, message),
    };
  }
}
