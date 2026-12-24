import { parseInput } from '../../../../core/application/parse-input';
import { ErrorCode } from '../../../../core/domain/error-code';
import { AppException } from '../../../../core/domain/exception';
import { Inject, Injectable } from '../../../../di';
import { ISessionIssuer, SESSION_ISSUER_TOKEN } from '../../domain/session';

import {
  IUserRepository,
  USER_REPOSITORY_TOKEN,
} from '../../domain/user.repository.interface';
import { PasswordUtil } from '../shared/password.util';
import { LoginSchema } from './login.schema';

@Injectable()
export class Login {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: IUserRepository,
    @Inject(SESSION_ISSUER_TOKEN)
    private readonly sessionIssuer: ISessionIssuer,
  ) {}

  public async execute(raw: unknown): Promise<{ token: string }> {
    const input = parseInput(LoginSchema, raw);

    const user = await this.userRepository.findByEmail(input.email);
    if (
      !user ||
      !(await PasswordUtil.compare(input.password, user.passwordHash))
    )
      throw new AppException(ErrorCode.INVALID_CREDENTIALS);

    return this.sessionIssuer.issue(user.id);
  }
}
