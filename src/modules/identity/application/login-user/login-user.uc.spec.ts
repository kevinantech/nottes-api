import bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { JwtUtil } from '../jwt.util';
import {
  AppException,
  ValidationException,
} from '../../../../core/shared/domain/exception';
import { User } from '../../domain/user';
import { IUserRepository } from '../../domain/user.repository.interface';
import { LoginUserInput } from './login-user.schema';
import { LoginUser } from './login-user.uc';

const validInput: LoginUserInput = {
  email: 'kevin@example.com',
  password: 'Password123',
};

const validPasswordHash = bcrypt.hashSync(validInput.password, 4);

const makeUser = (overrides: Partial<User> = {}): User => ({
  id: 'e1007f1a-9745-4db7-aaed-0011be5eafab',
  name: 'Kevin Gomez',
  email: validInput.email,
  password_hash: validPasswordHash,
  createdAt: new Date(),
  ...overrides,
});

/**
 * Inicializa `LoginUserUseCase` con dependencias simuladas en un estado válido (happy path).
 *
 * @param options.user Usuario devuelto por `userRepository.findByEmail` (`null` simula correo no registrado)
 * @param options.token Token devuelto por `JwtUtil.sign`
 */
const setup = ({
  user = makeUser(),
  token = 'signed.jwt.token',
}: {
  user?: User | null;
  token?: string;
} = {}) => {
  const userRepository = {
    findByEmail: vi.fn().mockResolvedValue(user),
  } as unknown as IUserRepository;

  const compareSpy = vi.spyOn(bcrypt, 'compare');
  const signSpy = vi.spyOn(JwtUtil, 'sign').mockReturnValue(token);

  return {
    useCase: new LoginUser(userRepository),
    userRepository,
    compareSpy,
    signSpy,
  };
};

describe('LoginUserUseCase.execute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = 'test-jwt-secret';
  });

  it('throws ValidationException when input is invalid', async () => {
    const { useCase, userRepository } = setup();

    await expect(
      useCase.execute({ email: '', password: '' }),
    ).rejects.toBeInstanceOf(ValidationException);

    expect(userRepository.findByEmail).not.toHaveBeenCalled();
  });

  it('throws AppException without comparing password when email is not registered', async () => {
    const { useCase, userRepository, compareSpy, signSpy } = setup({
      user: null,
    });

    await expect(useCase.execute(validInput)).rejects.toMatchObject({
      message: 'Correo o contraseña incorrectos',
    } as Pick<AppException, 'message'>);

    expect(userRepository.findByEmail).toHaveBeenCalledTimes(1);
    expect(userRepository.findByEmail).toHaveBeenCalledWith(validInput.email);
    expect(compareSpy).not.toHaveBeenCalled();
    expect(signSpy).not.toHaveBeenCalled();
  });

  it('throws AppException without signing JWT when password does not match', async () => {
    const { useCase, userRepository, compareSpy, signSpy } = setup();
    const invalidPassword = 'OtraClave123';

    await expect(
      useCase.execute({ email: validInput.email, password: invalidPassword }),
    ).rejects.toMatchObject({
      message: 'Correo o contraseña incorrectos',
    } as Pick<AppException, 'message'>);

    expect(userRepository.findByEmail).toHaveBeenCalledTimes(1);
    expect(userRepository.findByEmail).toHaveBeenCalledWith(validInput.email);
    expect(compareSpy).toHaveBeenCalledTimes(1);
    expect(compareSpy).toHaveBeenCalledWith(invalidPassword, validPasswordHash);
    expect(signSpy).not.toHaveBeenCalled();
  });
});
