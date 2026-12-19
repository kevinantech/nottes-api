import { User } from './user';

export const USER_REPOSITORY_TOKEN = Symbol('IUserRepository');

export type MutableUser = Partial<
  Pick<User, 'name' | 'email' | 'password_hash'>
>;

export interface IUserRepository {
  save(user: User): Promise<void>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  updateById(id: string, value: MutableUser): Promise<User | null>;
}

