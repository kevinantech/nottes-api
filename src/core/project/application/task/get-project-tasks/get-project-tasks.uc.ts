import { Inject, Injectable } from '../../../../../di';
import {
  CursorPagination,
  decodeCursor,
  encodeCursor,
} from '../../../../shared/application/pagination';
import { parseInput } from '../../../../shared/application/parse-input';
import { ErrorCode } from '../../../../shared/domain/error-code';
import { AppException } from '../../../../shared/domain/exception';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { TaskResponse } from '../../../domain/task/task.entity';
import { ITaskRepository } from '../../../domain/task/task.repository.interface';
import { TaskMapper } from '../task.mapper';
import { GetProjectTasksSchema } from './get-project-tasks.schema';
import { TaskCursorSchemaOutput, TaskCursorSchema } from './task-cursor';

@Injectable()
export class GetProjectTasks {
  constructor(
    @Inject('ITaskRepository') private readonly taskRepository: ITaskRepository,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
  ) {}

  async execute(
    raw: unknown,
    actorId: string,
  ): Promise<CursorPagination<TaskResponse>> {
    const { projectId, limit, cursor, filter } = parseInput(
      GetProjectTasksSchema,
      raw,
    );

    const actorMember = await this.memberRepository.findByProjectAndUser(
      projectId,
      actorId,
    );
    if (!actorMember) throw new AppException(ErrorCode.PROJECT_NOT_FOUND);

    const decodedCursor = cursor
      ? decodeCursor(cursor, TaskCursorSchema)
      : undefined;

    const data = await this.taskRepository.findByProject({
      projectId,
      filter,
      after: decodedCursor,
      limit: limit + 1, // Pide una más para ver si hay otra página
    });

    const hasNextPage = data.length > limit;
    const page = hasNextPage ? data.slice(0, limit) : data;
    const pageLastItem = page[page.length - 1];

    const nextCursor = hasNextPage
      ? encodeCursor({
          id: pageLastItem.id,
          createdAt: pageLastItem.createdAt,
        } satisfies TaskCursorSchemaOutput)
      : undefined;

    return {
      data: page.map((t) => TaskMapper.toRespose(t)),
      hasNextPage,
      nextCursor,
    };
  }
}
