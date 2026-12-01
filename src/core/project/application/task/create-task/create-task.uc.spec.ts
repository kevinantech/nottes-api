import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AppException,
  ValidationException,
} from '../../../../shared/domain/exception';
import { MemberRole } from '../../../domain/member/member-role.enum';
import { IMember } from '../../../domain/member/member.entity';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { Task } from '../../../domain/task/task.entity';
import { ITaskRepository } from '../../../domain/task/task.repository.interface';
import { CreateTaskInput } from './create-task.schema';
import { CreateTaskUseCase } from './create-task.uc';
import { TaskStatus } from '../../../domain/task/enum/task-status.enum';

const ACTOR_ID = '61e2fd84-bda8-4c22-9754-d40f5b17aa02';
const PROJECT_ID = '7c3d915a-6f57-4399-84f7-f02caa030215';
const ASSIGNEE_ID = 'a44f3489-521c-490c-a2c8-9a28c34fa4cb';

const makeMember = (role: MemberRole, userId = ACTOR_ID): IMember => ({
  id: '6da35e7c-dd01-4fd3-b112-ed91b848225a',
  projectId: PROJECT_ID,
  userId,
  role,
  joinedAt: new Date('2026-01-01T00:00:00.000Z'),
});

describe('CreateTaskUseCase', () => {
  describe('execute', () => {
    let memeberRepository: {
      findByProjectAndUser: ReturnType<typeof vi.fn>;
    };

    let taskRepository: {
      save: ReturnType<typeof vi.fn>;
    };

    let useCase: CreateTaskUseCase;

    beforeEach(() => {
      memeberRepository = {
        findByProjectAndUser: vi.fn(),
      };

      taskRepository = {
        save: vi.fn(),
      };

      useCase = new CreateTaskUseCase(
        memeberRepository as unknown as IMemberRepository,
        taskRepository as unknown as ITaskRepository,
      );
    });

    it('throws ValidationException when input is invalid', async () => {
      const invalidInput = {
        title: '',
        projectId: '',
      };

      await expect(
        useCase.execute(invalidInput, 'actorId'),
      ).rejects.toBeInstanceOf(ValidationException);

      expect(memeberRepository.findByProjectAndUser).not.toHaveBeenCalled();
      expect(taskRepository.save).not.toHaveBeenCalled();
    });

    it('throws 404 AppException when actor is not a project member', async () => {
      memeberRepository.findByProjectAndUser.mockResolvedValue(null);

      await expect(
        useCase.execute(
          {
            title: 'Implementar autenticación',
            projectId: PROJECT_ID,
          } as CreateTaskInput,
          ACTOR_ID,
        ),
      ).rejects.toMatchObject({
        constructor: AppException,
        message: 'Proyecto no encontrado',
        statusCode: 404,
      });

      expect(taskRepository.save).not.toHaveBeenCalled();
    });

    it('throws 403 AppException when actor lacks task creation permission', async () => {
      memeberRepository.findByProjectAndUser.mockResolvedValue(
        makeMember(MemberRole.VIEWER, ACTOR_ID),
      );

      await expect(
        useCase.execute(
          {
            title: 'Implementar autenticación',
            projectId: PROJECT_ID,
          } as CreateTaskInput,
          ACTOR_ID,
        ),
      ).rejects.toMatchObject({
        constructor: AppException,
        message: 'No tienes permisos para crear tareas',
        statusCode: 403,
      });

      expect(taskRepository.save).not.toHaveBeenCalled();
    });

    it('throws AppException when assignee is not a project member', async () => {
      memeberRepository.findByProjectAndUser
        .mockResolvedValueOnce(makeMember(MemberRole.ADMIN, ACTOR_ID)) // Actor member
        .mockResolvedValueOnce(null); // Assignee member

      await expect(
        useCase.execute(
          {
            title: 'Implementar autenticación',
            projectId: PROJECT_ID,
            assigneeId: ASSIGNEE_ID,
          },
          ACTOR_ID,
        ),
      ).rejects.toMatchObject({
        constructor: AppException,
        message: 'El usuario no pertenece al proyecto',
        statusCode: 400,
      });

      expect(taskRepository.save).not.toHaveBeenCalled();
    });

    it('throws AppException when assignee role is not assignable', async () => {
      memeberRepository.findByProjectAndUser
        .mockResolvedValueOnce(makeMember(MemberRole.OWNER, ACTOR_ID)) // Actor member
        .mockResolvedValueOnce(makeMember(MemberRole.VIEWER, ASSIGNEE_ID)); // Assignee member

      await expect(
        useCase.execute(
          {
            title: 'Implementar autenticación',
            projectId: PROJECT_ID,
            assigneeId: ASSIGNEE_ID,
          },
          ACTOR_ID,
        ),
      ).rejects.toMatchObject({
        constructor: AppException,
        message: 'Este miembro no puede recibir tareas',
        statusCode: 400,
      });

      expect(taskRepository.save).not.toHaveBeenCalled();
    });

    it('skips redundant membership lookup on self-assignment', async () => {
      memeberRepository.findByProjectAndUser.mockResolvedValueOnce(
        makeMember(MemberRole.MEMBER, ACTOR_ID),
      ); // Actor member

      await expect(
        useCase.execute(
          {
            title: 'Implementar autenticación',
            projectId: PROJECT_ID,
            assigneeId: ACTOR_ID,
          },
          ACTOR_ID,
        ),
      ).resolves.not.toThrow();

      expect(memeberRepository.findByProjectAndUser).toHaveBeenCalledTimes(1);
      expect(taskRepository.save).toHaveBeenCalledTimes(1);
    });

    it('creates and persists task with default values', async () => {
      memeberRepository.findByProjectAndUser.mockResolvedValueOnce(
        makeMember(MemberRole.MEMBER, ACTOR_ID),
      ); // Actor member

      await useCase.execute(
        {
          projectId: PROJECT_ID,
          title: '  Configurar pipeline CI  ',
        },
        ACTOR_ID,
      );

      expect(taskRepository.save).toHaveBeenCalledTimes(1);

      const savedTask: Task = taskRepository.save.mock.calls[0][0];
      expect(savedTask).toBeInstanceOf(Task);
      expect(savedTask.id).toBeTypeOf('string');
      expect(savedTask.title).toBe('Configurar pipeline CI');
      expect(savedTask.description).toBeNull();
      expect(savedTask.projectId).toBe(PROJECT_ID);
      expect(savedTask.creatorId).toBe(ACTOR_ID);
      expect(savedTask.assigneeId).toBeNull();
      expect(savedTask.status).toBe(TaskStatus.TODO);
      expect(savedTask.dueDate).toBeNull();
      expect(savedTask.closeReason).toBeNull();
      expect(savedTask.closeNote).toBeNull();
      expect(savedTask.closedAt).toBeNull();
    });

    it('creates and persists task with optional fields', async () => {
      memeberRepository.findByProjectAndUser
        .mockResolvedValueOnce(makeMember(MemberRole.OWNER, ACTOR_ID))
        .mockResolvedValueOnce(makeMember(MemberRole.MEMBER, ASSIGNEE_ID));

      const dueDateIso = '2026-12-20T18:00:00.000Z';

      await useCase.execute(
        {
          title: 'Diseñar la interfaz de usuario',
          description:
            '  Diseñar el flujo de la aplicación y componentes principales  ',
          projectId: PROJECT_ID,
          assigneeId: ASSIGNEE_ID,
          dueDate: dueDateIso,
        },
        ACTOR_ID,
      );

      expect(taskRepository.save).toHaveBeenCalledTimes(1);

      const savedTask: Task = taskRepository.save.mock.calls[0][0];
      expect(savedTask.title).toBe('Diseñar la interfaz de usuario');
      expect(savedTask.description).toBe(
        'Diseñar el flujo de la aplicación y componentes principales',
      );
      expect(savedTask.assigneeId).toBe(ASSIGNEE_ID);
      expect(savedTask.dueDate).toEqual(new Date(dueDateIso));
    });
  });
});
