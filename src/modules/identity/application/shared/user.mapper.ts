import { User } from '../../domain/user';
import { UserResponse } from './user.response';

export class UserMapper {
  static toResponse(u: User): UserResponse {
    return {
      id: u.id,
      name: u.name,
      email: u.email,
    };
  }
}
