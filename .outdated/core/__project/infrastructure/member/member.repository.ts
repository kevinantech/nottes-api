import { Injectable } from '../../../../../src/di';
import { AppException } from '../../../_shared/domain/exception';
import { TransactionContext } from '../../../_shared/domain/unit-of-work.interface';
import { toSession } from '../../../_shared/infrastructure/mongo-unit-of-work';
import { IMember } from '../../domain/member/member.entity';
import { IMemberRepository } from '../../domain/member/member.repository.interface';
import { MemberRole } from '../../domain/member/member-role.enum';
import { MemberModel } from './member.model';

const isDuplicateKeyError = (error: unknown): boolean => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  );
};

@Injectable()
export class MemberRepository implements IMemberRepository {
  async findByProjectId(projectId: string): Promise<IMember[]> {
    return await MemberModel.find({ projectId })
      .sort({ joinedAt: 1 })
      .lean()
      .exec();
  }

  async findByProjectAndUser(
    projectId: string,
    userId: string,
  ): Promise<IMember | null> {
    return await MemberModel.findOne({ projectId, userId }).lean().exec();
  }

  async findByUserId(userId: string): Promise<IMember[]> {
    return await MemberModel.find({ userId })
      .sort({ joinedAt: -1 }) // Aprovecha el indice compuesto
      .lean()
      .exec();
  }

  async save(member: IMember, tx: TransactionContext): Promise<IMember> {
    const session = toSession(tx);

    try {
      const [result] = await MemberModel.create([member], { session });
      return result;
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new AppException(
          'El usuario ya es miembro del proyecto',
          409,
          'MEMBER_ALREADY_EXISTS',
        );
      }

      throw error;
    }
  }

  async updateRole(
    projectId: string,
    userId: string,
    role: MemberRole,
    tx?: TransactionContext,
  ): Promise<IMember | null> {
    return await MemberModel.findOneAndUpdate(
      { projectId, userId },
      { $set: { role } },
      { new: true, session: toSession(tx) },
    )
      .lean()
      .exec();
  }

  async delete(
    projectId: string,
    userId: string,
    tx?: TransactionContext,
  ): Promise<IMember | null> {
    return await MemberModel.findOneAndDelete(
      { projectId, userId },
      { session: toSession(tx) },
    )
      .lean()
      .exec();
  }

  async deleteByProjectId(
    projectId: string,
    tx?: TransactionContext,
  ): Promise<void> {
    await MemberModel.deleteMany(
      { projectId },
      { session: toSession(tx) },
    ).exec();
  }
}

