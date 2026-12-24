import { parseInput } from '../../../../core/application/parse-input';
import { ErrorCode } from '../../../../core/domain/error-code';
import { AppException } from '../../../../core/domain/exception';
import { Inject, Injectable } from '../../../../di';
import {
  IProjectRepository,
  PROJECT_REPOSITORY_TOKEN,
} from '../../domain/project.repository.interface';
import { ProjectMapper, ProjectResponse } from '../shared/project.mapper';
import { UpdateProjectSchema } from './edit-project.schema';

@Injectable()
export class EditProject {
  constructor(
    @Inject(PROJECT_REPOSITORY_TOKEN)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(actorId: string, raw: unknown): Promise<ProjectResponse> {
    const input = parseInput(UpdateProjectSchema, raw);

    const project = await this.projectRepository.findById(input.id);
    if (!project) throw new AppException(ErrorCode.PROJECT_NOT_FOUND);

    const actor = await this.projectRepository.findMember(actorId);
    if (!actor) throw new AppException(ErrorCode.PROJECT_MEMBER_NOT_FOUND);

    project.updateInfo(
      {
        title: input.title,
        description: input.description,
      },
      { actor },
    );

    await this.projectRepository.save(project);
    return ProjectMapper.toResponse(project);
  }
}
