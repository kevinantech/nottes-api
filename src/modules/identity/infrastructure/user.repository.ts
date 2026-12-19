import { Injectable } from '../../../di';
import { User } from '../domain/user';
import {
  IUserRepository,
  MutableUser,
} from '../domain/user.repository.interface';
import { UserModel } from './user.model';

@Injectable()
export class UserRepository implements IUserRepository {
  async save(user: User): Promise<void> {
    await new UserModel(user).save();
  }

  async findById(id: string): Promise<User | null> {
    return await UserModel.findOne({ id }).lean().exec();
  }

  async findByEmail(email: string): Promise<User | null> {
    return await UserModel.findOne({ email }).lean().exec();
  }

  async updateById(id: string, value: MutableUser): Promise<User | null> {
    return await UserModel.findOneAndUpdate(
      { id },
      { ...value },
      { returnDocument: 'after' },
    )
      .lean()
      .exec();
  }
}

