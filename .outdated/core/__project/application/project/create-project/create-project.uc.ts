import z from 'zod';
import { Inject, Injectable } from '../../../../../di';
import {
  AppException,
  ValidationException,
} from '../../../../_shared/domain/exception';
import { IUnitOfWork } from '../../../../_shared/domain/unit-of-work.interface';
import { MAX_MEMBERSHIP_PER_USER } from '../../../../../modules/identity/domain/user.constants';
import { IUserRepository } from '../../../../../modules/identity/domain/user.repository.interface';
import { Member } from '../../../domain/member/member.factory';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { IProjectResponse } from '../../../domain/project/project.entity';
import { ProjectMapper } from '../project.mapper';
import { IProjectRepository } from '../../../../../modules/project/domain/project.repository.interface';
import Project from '../../../domain/project/project.factory';
import {
  CreateProjectInput,
  CreateProjectSchema,
} from './create-project.schema';

@Injectable()
export class CreateProjectUseCase {
  constructor(
    @Inject('IUserRepository') private readonly userRepository: IUserRepository,
    @Inject('IProjectRepository')
    private readonly projectRepository: IProjectRepository,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
    @Inject('IUnitOfWork') private readonly unitOfWork: IUnitOfWork,
  ) {}

  /**
   * Permite crear un nuevo proyecto y asignar al usuario como propietario del mismo.
   *
   * 1. Verifica que el usuario no haya alcanzado el límite de proyectos permitidos.
   * @param raw
   * @param ownerId
   * @returns
   */
  async execute(
    raw: CreateProjectInput,
    ownerId: string,
  ): Promise<IProjectResponse> {
    const { data: input, error } = z.safeParse(CreateProjectSchema, raw);
    if (error) throw ValidationException.fromZod(error);

    const newProject = await this.unitOfWork.run(async (tx) => {
      // Evita que peticiones concurrentes permitan superar el límite de proyectos de un usuario
      const slotReserved = await this.userRepository.reserveMembershipSlot(
        ownerId,
        MAX_MEMBERSHIP_PER_USER,
        tx,
      );

      if (!slotReserved) {
        throw new AppException(
          'No puedes crear más proyectos. Límite alcanzado.',
        );
      }

      const project = Project.createNew(
        input.title,
        input.description,
        ownerId,
      );

      const owner = Member.createOwner(project.id, ownerId);

      const savedProject = await this.projectRepository.save(project, tx);
      await this.memberRepository.save(owner, tx);

      return savedProject;
    });

    return ProjectMapper.toResponse(newProject);
  }
}
