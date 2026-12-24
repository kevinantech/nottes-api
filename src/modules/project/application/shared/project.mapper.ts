import { Project } from '../../domain/project';

export type ProjectResponse = {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
};

export class ProjectMapper {
  public static toResponse(project: Project): ProjectResponse {
    return {
      id: project.id,
      title: project.title,
      ...(project.description ? { description: project.description } : {}),
      createdAt: project.createdAt.toISOString(),
    };
  }
}
