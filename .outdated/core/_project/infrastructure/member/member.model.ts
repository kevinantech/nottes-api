import { IndexDirection, Schema, model } from 'mongoose';
import { IMember } from '../../domain/member/member.entity';
import { MemberRole } from '../../domain/member/member-role.enum';

const MemberSchema = new Schema<IMember>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    projectId: {
      type: String,
      required: true,
      ref: 'projects',
    },
    userId: {
      type: String,
      required: true,
      ref: 'users',
    },
    role: {
      type: String,
      enum: MemberRole,
      required: true,
    },
    joinedAt: {
      type: Date,
      required: true,
    },
    invitedBy: {
      type: String,
      ref: 'users',
    },
  },
  {
    versionKey: false,
  },
);

// Evita que un mismo usuario sea agregado dos veces al mismo proyecto
// TODO: Crear test para probarlo
type MemberProjectUserIndex = Record<
  keyof Pick<IMember, 'projectId' | 'userId'>,
  IndexDirection
>;

MemberSchema.index(
  { projectId: 1, userId: 1 } satisfies MemberProjectUserIndex,
  { unique: true },
);

type MemberUserJoinedAtIndex = Record<
  keyof Pick<IMember, 'userId' | 'joinedAt'>,
  IndexDirection
>;

// Optimiza listar las membresías de un usuario ordenadas por ingreso más reciente
MemberSchema.index({
  userId: 1,
  joinedAt: -1,
} satisfies MemberUserJoinedAtIndex);

const MemberModel = model('project_members', MemberSchema);
export { MemberModel };

