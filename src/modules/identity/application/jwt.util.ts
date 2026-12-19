import jwt from 'jsonwebtoken';

const secret: string = <string>process.env.JWT_SECRET;

export class JwtUtil {
  /**
   * @param payload
   * @param expiration
   * @param secret defautl: process.env.JWT_SECRET
   * @returns
   */
  static sign<T extends {}>(payload: T, expiration: string | number) {
    return jwt.sign(payload, secret, { expiresIn: expiration });
  }

  /**
   * @param payload
   * @param secret defautl: process.env.JWT_SECRET
   * @returns
   */
  static verify(token: string) {
    return jwt.verify(token, secret);
  }
}
