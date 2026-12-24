import { describe, expect, it, vi } from 'vitest';
import { CreateProjectUseCase } from './create-project.uc';
import { IUserRepository } from '../../../identity/domain/user.repository.interface';
import { IProjectRepository } from '../../domain/project.repository.interface';
import { IMemberRepository } from '../../../../../.outdated/core/_project/domain/member/member.repository.interface';
import { IUnitOfWork } from '../../../../../.outdated/core/_shared/domain/unit-of-work.interface';
import {
  AppException,
  ValidationException,
} from '../../../../shared/domain/exception';
import { CreateProjectInput } from './create-project.schema';
import { MAX_MEMBERSHIP_PER_USER } from '../../../../../modules/identity/domain/user.constants';
import { MemberRole } from '../../../../../.outdated/core/_project/domain/member/member-role.enum';
import { ProjectMapper } from '../shared/project.mapper';
import { IProject } from '../../../../../.outdated/core/_project/domain/project/project.entity';

type SetupOptions = {
  isMembershipSlotReserved?: boolean;
};

const VALID_OWNER_ID = '90962f18-2da3-416b-982d-f3beb2331d1b';

const validInput: CreateProjectInput = {
  title: 'Proyecto 1',
  description: 'Descripción del proyecto 1',
};

/**
 * Inicializa `CreateProjectUseCase` con dependencias simuladas en estado válido (happy path).
 *
 * @param options.slotReserved Resultado de `reserveMembershipSlot` (`false` simula límite alcanzado)
 */
const setup = ({ isMembershipSlotReserved = true }: SetupOptions = {}) => {
  const tx = { __brand: 'TransactionContext' } as const;

  const userRepository = {
    reserveMembershipSlot: vi.fn().mockResolvedValue(isMembershipSlotReserved),
  } as unknown as IUserRepository;

  const projectRepository = {
    save: vi.fn(async (project: IProject) => project),
  } as unknown as IProjectRepository;

  const memberRepository = {
    save: vi.fn().mockResolvedValue(undefined),
  } as unknown as IMemberRepository;

  const unitOfWork = {
    run: async (work: (tx: any) => Promise<any>) => {
      return work(tx);
    },
  } as unknown as IUnitOfWork;

  return {
    useCase: new CreateProjectUseCase(
      userRepository,
      projectRepository,
      memberRepository,
      unitOfWork,
    ),
    userRepository,
    projectRepository,
    memberRepository,
    unitOfWork,
    tx,
  };
};

describe('CreateProjectUseCase', () => {
  it('throws ValidationException whitout starting a transaction when input is invalid', async () => {
    const { useCase, unitOfWork } = setup();
    const unitOfWorkSpyRun = vi.spyOn(unitOfWork, 'run');

    await expect(
      useCase.execute({ title: '', description: '' }, 'actor-id'),
    ).rejects.toBeInstanceOf(ValidationException);

    expect(unitOfWorkSpyRun).not.toHaveBeenCalled();
  });

  it('throws AppException when user reaches the project limit', async () => {
    const { useCase, projectRepository, memberRepository } = setup({
      isMembershipSlotReserved: false,
    });

    await expect(
      useCase.execute(validInput, VALID_OWNER_ID),
    ).rejects.toMatchObject({
      message: 'No puedes crear más proyectos. Límite alcanzado.',
    } as Pick<AppException, 'message'>);

    expect(projectRepository.save).not.toHaveBeenCalled();
    expect(memberRepository.save).not.toHaveBeenCalled();
  });

  it('creates a project with owner membership atomically and returns the mapped project', async () => {
    const { useCase, userRepository, projectRepository, memberRepository, tx } =
      setup();

    const result = await useCase.execute(validInput, VALID_OWNER_ID);

    expect(userRepository.reserveMembershipSlot).toHaveBeenCalledWith(
      VALID_OWNER_ID,
      MAX_MEMBERSHIP_PER_USER,
      tx,
    );

    expect(projectRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: expect.any(String),
        title: validInput.title,
        description: validInput.description,
        ownerId: VALID_OWNER_ID,
        memberCount: 1,
        createdAt: expect.any(Date),
      }),
      tx,
    );

    const savedProject = vi.mocked(projectRepository.save).mock.calls[0][0];

    expect(memberRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        projectId: savedProject.id,
        userId: VALID_OWNER_ID,
        role: MemberRole.OWNER,
      }),
      tx,
    );

    expect(result).toEqual(ProjectMapper.toResponse(savedProject));
  });
});
