import { parseInput } from '../../../../core/application/parse-input';
import { Inject, Injectable } from '../../../../di';
import { Project } from '../../domain/project';
import {
  IProjectRepository,
  PROJECT_REPOSITORY_TOKEN,
} from '../../domain/project.repository.interface';
import { ProjectMapper, ProjectResponse } from '../shared/project.mapper';
import { CreateProjectSchema } from './create-project.schema';

@Injectable()
export class CreateProject {
  constructor(
    @Inject(PROJECT_REPOSITORY_TOKEN)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(ownerId: string, raw: unknown): Promise<ProjectResponse> {
    const input = parseInput(CreateProjectSchema, raw);

    const membershipCount: number =
      await this.projectRepository.countActiveByUserId(ownerId);

    const project = Project.create({ ...input, ownerId }, { membershipCount });

    await this.projectRepository.save(project);

    return ProjectMapper.toResponse(project);
  }
}
