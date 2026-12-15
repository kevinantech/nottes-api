import { ErrorCode } from './error-code';

export interface FieldError {
  field: string;
  code?: string;
  params?: Record<string, unknown>;
}

export interface ErrorResponse {
  message: string;
  code: string;
  errors?: FieldError[];
}

export class AppException extends Error {
  constructor(
    public readonly code: ErrorCode,
    public readonly meta?: Record<string, unknown>,
  ) {
    super(code);
    this.name = this.constructor.name;
  }
}

export class ValidationException extends AppException {
  constructor(public readonly issues: FieldError[]) {
    super(ErrorCode.VALIDATION_FAILED);
  }
}
