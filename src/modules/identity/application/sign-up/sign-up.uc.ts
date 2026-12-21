import Logger from '../../../../config/logger';
import { parseInput } from '../../../../core/shared/application/parse-input';
import { ErrorCode } from '../../../../core/shared/domain/error-code';
import { AppException } from '../../../../core/shared/domain/exception';
import { Inject, Injectable } from '../../../../di';
import {
  ISessionIssuer,
  IssuedSession,
  SESSION_ISSUER_TOKEN,
} from '../../domain/session';
import { UserFactory } from '../../domain/user';
import {
  IUserRepository,
  USER_REPOSITORY_TOKEN,
} from '../../domain/user.repository.interface';
import { PasswordUtil } from '../password.util';
import { SignUpSchema } from './sign-up.schema';

@Injectable()
export class SignUp {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: IUserRepository,

    @Inject(SESSION_ISSUER_TOKEN)
    private readonly sessionIssuer: ISessionIssuer,
  ) {}

  async execute(raw: unknown): Promise<IssuedSession> {
    const { email, name, password } = parseInput(SignUpSchema, raw);

    const exists = await this.userRepository.findByEmail(email);
    if (exists) throw new AppException(ErrorCode.USER_ALREADY_EXISTS);

    const user = UserFactory.create({
      name,
      email,
      password_hash: await PasswordUtil.hash(password),
    });

    await this.userRepository.save(user);

    // TODO: Improve log.
    /* Logger.info(`User registered`); */

    return this.sessionIssuer.issue(user.id);
  }
}
