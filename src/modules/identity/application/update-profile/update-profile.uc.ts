import { parseInput } from '../../../../core/shared/application/parse-input';
import { ErrorCode } from '../../../../core/shared/domain/error-code';
import { AppException } from '../../../../core/shared/domain/exception';
import { Inject, Injectable } from '../../../../di';
import {
  IUserRepository,
  USER_REPOSITORY_TOKEN,
} from '../../domain/user.repository.interface';
import { UserMapper } from '../user.mapper';
import { UserResponse } from '../user.response';
import { UpdateProfileSchema } from './update-profile.schema';

@Injectable()
export class UpdateProfile {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: IUserRepository,
  ) {}

  public async execute(id: string, raw: unknown): Promise<UserResponse> {
    const input = parseInput(UpdateProfileSchema, raw);
    const user = await this.userRepository.updateById(id, { ...input });
    if (!user) throw new AppException(ErrorCode.USER_NOT_FOUND);
    return UserMapper.toResponse(user);
  }
}
