import { Injectable } from '../../../di';
import { Project } from '../domain/project';
import { ProjectMember } from '../domain/project-member';
import { IProjectRepository } from '../domain/project.repository.interface';
import { ProjectModel } from './project.model';

@Injectable()
export class ProjectRepository implements IProjectRepository {
  async save(project: Project): Promise<void> {
    await ProjectModel.updateOne(
      { id: project.id },
      {
        $set: {
          title: project.title,
          description: project.description,
          members: project.members,
          archivedAt: project.archivedAt,
        },
        $setOnInsert: {
          ownerId: project.ownerId,
          createdAt: project.createdAt,
        },
      },
      { upsert: true },
    ).exec();
  }

  async findById(id: string): Promise<Project | null> {
    const doc = await ProjectModel.findOne({ id }).lean().exec();
    return doc ? Project.fromPersistence(doc) : null;
  }

  /* TODO: Resolver */
  async findMember(userId: string): Promise<ProjectMember | null> {
    return null;
  }

  async countActiveByUserId(userId: string): Promise<number> {
    return await ProjectModel.countDocuments({
      'members.userId': userId,
      archivedAt: null,
    });
  }
}
