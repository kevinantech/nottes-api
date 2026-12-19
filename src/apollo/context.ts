import 'dotenv/config';
import { AppException } from '../core/shared/domain/exception';
import { ErrorCode } from '../core/shared/domain/error-code';
import { JwtUtil } from '../modules/identity/application/jwt.util';

export interface UserPayload {
  id: string;
}

export interface Context {
  user: UserPayload | null;
}

const validateToken = (token?: string) => {
  if (!token) return null;

  try {
    const payload = JwtUtil.verify(token);
    return payload;
  } catch (e) {
    throw new AppException(ErrorCode.AUTH_FAILED);
  }
};
export { validateToken };

