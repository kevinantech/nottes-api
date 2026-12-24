import { model, Schema } from 'mongoose';
import { PersistedProject } from '../domain/project';
import { PersistedProjectMember, ProjectRole } from '../domain/project-member';

const ProjectMemberSchema = new Schema<PersistedProjectMember>(
  {
    id: {
      type: String,
      required: true,
    },
    userId: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: Object.values(ProjectRole),
      required: true,
    },
    joinedAt: {
      type: Date,
      required: true,
    },
  },
  { _id: false, versionKey: false, timestamps: false },
);

const ProjectSchema = new Schema<PersistedProject>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: null,
    },
    ownerId: {
      type: String,
      required: true,
      index: true,
    },
    members: {
      type: [ProjectMemberSchema],
      default: [],
    },
    createdAt: {
      type: Date,
      required: true,
    },
    archivedAt: {
      type: Date,
      default: null,
    },
  },
  { versionKey: false, timestamps: false },
);

// Mejora el rendimiento de las consultas al buscar los proyectos donde un usuario es miembro.
ProjectSchema.index({ 'members.userId': 1 });

export const ProjectModel = model('projects', ProjectSchema);
