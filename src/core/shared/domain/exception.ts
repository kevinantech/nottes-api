export interface ErrorResponse {
  message: string;
  code: string;
  errors?: FieldError[];
}

/**
 * @default statusCode 400
 */
export class AppException extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 400,
    public readonly code: string = 'APP_ERROR',
  ) {
    super(message);
  }

  toResponse(): ErrorResponse {
    return { message: this.message, code: this.code };
  }
}

export interface FieldError {
  field: string;
  message: string;
}

type ValidationExceptionOptions = {
  message?: string;
};

export class ValidationException extends AppException {
  constructor(
    public readonly issues: FieldError[],
    options: ValidationExceptionOptions = {},
  ) {
    super(options.message ?? 'Datos inválidos', 400, 'VALIDATION_ERROR');
  }

  toResponse(): ErrorResponse {
    return { ...super.toResponse(), errors: this.issues };
  }
}
