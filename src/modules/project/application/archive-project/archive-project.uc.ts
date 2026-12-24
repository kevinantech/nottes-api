import { parseInput } from '../../../../core/application/parse-input';
import { ErrorCode } from '../../../../core/domain/error-code';
import { AppException } from '../../../../core/domain/exception';
import { Inject } from '../../../../di';
import {
  IProjectRepository,
  PROJECT_REPOSITORY_TOKEN,
} from '../../domain/project.repository.interface';
import { ProjectMapper, ProjectResponse } from '../shared/project.mapper';
import { ProjectIdSchema } from './archive-project.schema';

export class ArchiveProject {
  constructor(
    @Inject(PROJECT_REPOSITORY_TOKEN)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(actorId: string, projectId: string): Promise<ProjectResponse> {
    const id = parseInput(ProjectIdSchema, projectId);
    const project = await this.projectRepository.findById(id);
    if (!project) throw new AppException(ErrorCode.PROJECT_NOT_FOUND);

    const actor = await this.projectRepository.findMember(actorId);
    if (!actor) throw new AppException(ErrorCode.PROJECT_MEMBER_NOT_FOUND);

    project.archive(actor);

    await this.projectRepository.save(project);

    return ProjectMapper.toResponse(project);
  }
}
