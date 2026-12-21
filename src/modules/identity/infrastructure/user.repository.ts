import { mongo } from 'mongoose';
import { ErrorCode } from '../../../core/shared/domain/error-code';
import { AppException } from '../../../core/shared/domain/exception';
import { Injectable } from '../../../di';
import { User } from '../domain/user';
import {
  IUserRepository,
  MutableUser,
} from '../domain/user.repository.interface';
import { UserModel } from './user.model';

@Injectable()
export class UserRepository implements IUserRepository {
  private readonly DUPLICATE_KEY_ERROR = 11000;

  async save(user: User): Promise<void> {
    try {
      await new UserModel(user).save();
    } catch (error) {
      /**
       * Previene que duplicados en el correo electronico (por race conditions).
       *
       * Aunque SignUp (caso de uso) verifica el correo con findByEmail antes de persistir,
       * dos peticiones simultáneas pueden superar esta validación.
       * En ese caso Mongo lanzara una excepción debido a la violación del indice unico del email.
       *
       * Ref:
       * - Error 11000 (DuplicateKey): https://www.mongodb.com/es/docs/manual/reference/error-codes/
       * - Índices únicos: https://www.mongodb.com/es/docs/v7.0/tutorial/unique-indexes-schema-validation/
       */
      if (
        error instanceof mongo.MongoServerError &&
        error.code === this.DUPLICATE_KEY_ERROR && //
        error.keyPattern?.email &&
        error.keyPattern?.email === 1 &&
        error.keyValue?.email === user.email
      ) {
        throw new AppException(ErrorCode.EMAIL_ALREADY_REGISTERED);
      }
      throw error;
    }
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

