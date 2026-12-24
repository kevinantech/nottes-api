import { Project } from './project';
import { ProjectMember } from './project-member';

export const PROJECT_REPOSITORY_TOKEN = Symbol('IProjectRepository');

export interface IProjectRepository {
  save(project: Project): Promise<void>;

  findById(id: string): Promise<Project | null>;

  findMember(userId: string): Promise<ProjectMember | null>;

  /** Cantidad de proyectos activos en los que hace parte un usuario */
  countActiveByUserId(userId: string): Promise<number>;
}

