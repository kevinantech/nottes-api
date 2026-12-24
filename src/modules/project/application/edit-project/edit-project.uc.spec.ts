import { describe, expect, it, vi } from 'vitest';
import { IProject } from '../../../../../.outdated/core/_project/domain/project/project.entity';
import { UpdateProjectInput } from './edit-project.schema';
import { IProjectRepository } from '../../domain/project.repository.interface';
import { EditProjectUseCase } from './edit-project.uc';
import {
  AppException,
  ValidationException,
} from '../../../../_shared/domain/exception';
import { ProjectMapper } from '../shared/project.mapper';

const VALID_PROJECT_ID = 'ff5d07e9-de68-4f70-a0e6-b5c19353ee0b';
const VALID_OWNER_ID = '0ce53b54-f6f8-457e-b2db-844138a653a6';

const validInput: UpdateProjectInput = {
  title: 'Proyecto Actualizado',
};

const makeProject = (overrides: Partial<IProject> = {}): IProject =>
  ({
    id: VALID_PROJECT_ID,
    title: 'Proyecto Original',
    description: 'Descripción original',
    ownerId: VALID_OWNER_ID,
    createdAt: new Date(),
  }) as IProject;

/**
 * Inicializa `EditProjectUseCase` con repositorios simulados para un caso de prueba válido.
 *
 * @param options.updatedProject Proyecto devuelto por `updateByIdAndOwnerId` (`null` simula inexistente o sin permisos)
 */
const setup = ({
  updatedProject = makeProject({ title: validInput.title }),
}: {
  updatedProject?: IProject | null;
} = {}) => {
  const projectRepository = {
    updateByIdAndOwnerId: vi.fn().mockResolvedValue(updatedProject),
  } as unknown as IProjectRepository;

  return {
    useCase: new EditProjectUseCase(projectRepository),
    projectRepository,
  };
};

describe('EditProjectUseCase.execute', () => {
  it('throws ValidationException when input is invalid', async () => {
    const { useCase, projectRepository } = setup();

    await expect(
      useCase.execute(VALID_PROJECT_ID, { title: '' }, VALID_OWNER_ID),
    ).rejects.toBeInstanceOf(ValidationException);

    expect(projectRepository.updateByIdAndOwnerId).not.toHaveBeenCalled();
  });

  it('throws AppException without querying repository when no fields are provided', async () => {
    const { useCase, projectRepository } = setup();

    await expect(
      useCase.execute(VALID_PROJECT_ID, {}, VALID_OWNER_ID),
    ).rejects.toMatchObject({
      message: 'No se proporcionaron campos para actualizar',
    } as Pick<AppException, 'message'>);

    expect(projectRepository.updateByIdAndOwnerId).not.toHaveBeenCalled();
  });

  it('throws AppException when project does not exist or owner is not the owner', async () => {
    const { useCase } = setup({ updatedProject: null });

    await expect(
      useCase.execute(VALID_PROJECT_ID, validInput, VALID_OWNER_ID),
    ).rejects.toMatchObject({
      message: 'Proyecto no encontrado',
    } as Pick<AppException, 'message'>);
  });

  it('updates only provided fields and return the mapped project', async () => {
    const updatedProject = makeProject({ title: 'Nuevo Título' });
    const { useCase, projectRepository } = setup({ updatedProject });

    const result = await useCase.execute(
      VALID_PROJECT_ID,
      { title: 'Nuevo Título', description: undefined },
      VALID_OWNER_ID,
    );

    expect(projectRepository.updateByIdAndOwnerId).toHaveBeenCalledWith(
      VALID_PROJECT_ID,
      VALID_OWNER_ID,
      { title: 'Nuevo Título' },
    );
    expect(result).toEqual(ProjectMapper.toResponse(updatedProject));
  });
});
