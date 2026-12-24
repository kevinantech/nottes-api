import { ErrorCode } from './error-code';
import { AppException } from './exception';

export interface IBusinessRule {
  isBroken(): boolean | Promise<boolean>;
  readonly code: ErrorCode;
  readonly meta?: Record<string, unknown>;
}

export async function checkRule(rule: IBusinessRule): Promise<void> {
  if (await rule.isBroken()) {
    throw new AppException(rule.code, rule.meta);
  }
}
