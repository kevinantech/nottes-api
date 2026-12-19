import bcrypt from 'bcryptjs';

export class PasswordUtil {
  public static async hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, await bcrypt.genSalt(10));
  }
  public static async compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
