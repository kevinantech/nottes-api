import { v4 as uuid } from 'uuid';

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  createdAt: Date;
  emailVerifiedAt: Date | null;
}

export type CreateUserInput = Pick<User, 'name' | 'email' | 'password_hash'>;

export class UserFactory {
  private constructor() {}

  static create({ name, email, password_hash }: CreateUserInput): User {
    return {
      id: uuid(),
      name,
      email,
      password_hash,
      emailVerifiedAt: null,
      createdAt: new Date(),
    };
  }
}

