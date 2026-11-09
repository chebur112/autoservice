import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { ForeignKeyConstraintError, UniqueConstraintError } from 'sequelize';

@Catch(UniqueConstraintError, ForeignKeyConstraintError)
export class SequelizeExceptionFilter implements ExceptionFilter {
  catch(error: UniqueConstraintError | ForeignKeyConstraintError, host: ArgumentsHost) {
    const message =
      error instanceof UniqueConstraintError
        ? 'Запись с такими данными уже существует'
        : 'Операция невозможна: есть связанные записи';

    host.switchToHttp().getResponse<Response>().status(HttpStatus.CONFLICT).json({
      statusCode: HttpStatus.CONFLICT,
      message,
      error: 'Conflict',
    });
  }
}
