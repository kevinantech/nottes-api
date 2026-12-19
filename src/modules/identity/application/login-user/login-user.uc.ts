import { parseInput } from '../../../../core/shared/application/parse-input';
import { ErrorCode } from '../../../../core/shared/domain/error-code';
import { AppException } from '../../../../core/shared/domain/exception';
import { Inject, Injectable } from '../../../../di';
import { SESSION_TTL_MS } from '../../domain/session';

import {
  IUserRepository,
  USER_REPOSITORY_TOKEN,
} from '../../domain/user.repository.interface';
import { JwtUtil } from '../jwt.util';
import { PasswordUtil } from '../password.util';
import { LoginUserSchema } from './login-user.schema';

@Injectable()
export class LoginUser {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: IUserRepository,
  ) {}

  public async execute(raw: unknown): Promise<{ token: string }> {
    const input = parseInput(LoginUserSchema, raw);

    const user = await this.userRepository.findByEmail(input.email);
    if (
      !user ||
      !(await PasswordUtil.compare(input.password, user.password_hash))
    )
      throw new AppException(ErrorCode.INVALID_CREDENTIALS);

    const token = JwtUtil.sign({ id: user.id }, SESSION_TTL_MS);
    return { token };
  }
}
