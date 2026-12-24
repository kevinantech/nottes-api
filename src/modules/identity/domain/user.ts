import { v4 as uuid } from 'uuid';

export interface User {
  id: string;
  name: string;
  email: string;

  /** @internal Solo para autenticación. Nunca exponer en responses. */
  passwordHash: string;

  createdAt: Date;
  emailVerifiedAt: Date | null;
}

export type CreateUserInput = Pick<User, 'name' | 'email' | 'passwordHash'>;

export class UserFactory {
  private constructor() {}

  static create({ name, email, passwordHash }: CreateUserInput): User {
    return {
      id: uuid(),
      name,
      email,
      passwordHash,
      emailVerifiedAt: null,
      createdAt: new Date(),
    };
  }
}

