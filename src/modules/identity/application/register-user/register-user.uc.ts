import Logger from '../../../../config/logger';
import { parseInput } from '../../../../core/shared/application/parse-input';
import { ErrorCode } from '../../../../core/shared/domain/error-code';
import { AppException } from '../../../../core/shared/domain/exception';
import { Inject, Injectable } from '../../../../di';

import { UserFactory } from '../../domain/user';
import {
  IUserRepository,
  USER_REPOSITORY_TOKEN,
} from '../../domain/user.repository.interface';
import { PasswordUtil } from '../password.util';
import { RegisterUserSchema } from './register-user.schema';

@Injectable()
export class RegisterUser {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(raw: unknown): Promise<void> {
    const { email, name, password } = parseInput(RegisterUserSchema, raw);

    const exists = await this.userRepository.findByEmail(email);
    if (exists) throw new AppException(ErrorCode.USER_ALREADY_EXISTS);

    await this.userRepository.save(
      UserFactory.create({
        name,
        email,
        password_hash: await PasswordUtil.hash(password),
      }),
    );

    // TODO: Improve log.
    Logger.info(`User registered`);
  }
}
