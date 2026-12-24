import { ErrorCode } from '../../../../core/domain/error-code';
import { AppException } from '../../../../core/domain/exception';
import { Inject, Injectable } from '../../../../di';
import {
  IUserRepository,
  USER_REPOSITORY_TOKEN,
} from '../../domain/user.repository.interface';
import { UserMapper } from '../shared/user.mapper';
import { UserResponse } from '../shared/user.response';

@Injectable()
export class GetProfile {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: IUserRepository,
  ) {}

  public async execute(id: string): Promise<UserResponse> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new AppException(ErrorCode.USER_NOT_FOUND);
    return UserMapper.toResponse(user);
  }
}
