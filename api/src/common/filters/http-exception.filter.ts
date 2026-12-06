import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

type ErrorBody = {
  code: string;
  message: string;
  details?: unknown;
};

const SAFE_INTERNAL_MESSAGE = 'Internal server error';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    const body: ErrorBody = {
      code: 'INTERNAL_ERROR',
      message: SAFE_INTERNAL_MESSAGE,
    };

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      const isClientError = status >= 400 && status < 500;

      if (typeof exceptionResponse === 'string') {
        body.code = HttpStatus[status] ?? 'HTTP_EXCEPTION';
        body.message = isClientError
          ? exceptionResponse
          : SAFE_INTERNAL_MESSAGE;
      } else if (exceptionResponse && typeof exceptionResponse === 'object') {
        const payload = exceptionResponse as Record<string, unknown>;
        const message = payload.message;

        body.code =
          typeof payload.error === 'string'
            ? payload.error
            : (HttpStatus[status] ?? 'HTTP_EXCEPTION');

        if (!isClientError) {
          body.code = 'INTERNAL_ERROR';
          body.message = SAFE_INTERNAL_MESSAGE;
        } else if (Array.isArray(message)) {
          body.message = 'Validation failed';
          body.details = message;
        } else if (typeof message === 'string') {
          body.message = message;
        } else {
          body.message = exception.message;
        }

        if (isClientError && payload.details !== undefined) {
          body.details = payload.details;
        }
      } else {
        body.code = HttpStatus[status] ?? 'HTTP_EXCEPTION';
        body.message = isClientError
          ? exception.message
          : SAFE_INTERNAL_MESSAGE;
      }
    }
    // Non-HttpException errors keep the fixed internal message (no raw Error.message).

    response.status(status).json(body);
  }
}
