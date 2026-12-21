import { parseInput } from '../../../../core/shared/application/parse-input';
import { ErrorCode } from '../../../../core/shared/domain/error-code';
import { AppException } from '../../../../core/shared/domain/exception';
import { Inject, Injectable } from '../../../../di';
import { ISessionIssuer, SESSION_ISSUER_TOKEN } from '../../domain/session';

import {
  IUserRepository,
  USER_REPOSITORY_TOKEN,
} from '../../domain/user.repository.interface';
import { PasswordUtil } from '../password.util';
import { SignInSchema } from './sign-in.schema';

@Injectable()
export class SignIn {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: IUserRepository,
    @Inject(SESSION_ISSUER_TOKEN)
    private readonly sessionIssuer: ISessionIssuer,
  ) {}

  public async execute(raw: unknown): Promise<{ token: string }> {
    const input = parseInput(SignInSchema, raw);

    const user = await this.userRepository.findByEmail(input.email);
    if (
      !user ||
      !(await PasswordUtil.compare(input.password, user.password_hash))
    )
      throw new AppException(ErrorCode.INVALID_CREDENTIALS);

    return this.sessionIssuer.issue(user.id);
  }
}
