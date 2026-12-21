import { Schema, model } from 'mongoose';
import { User } from '../domain/user';

const UserSchema = new Schema<User>(
  {
    id: {
      type: String,
      unique: true,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
    },
    password_hash: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      required: true,
    },
    emailVerifiedAt: {
      type: Date,
      default: null,
    },
  },
  {
    versionKey: false,
    timestamps: false,
  },
);
const UserModel = model('users', UserSchema);
export { UserModel };

