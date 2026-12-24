import z from 'zod';
import { Inject, Injectable } from '../../../../../di';
import {
  AppException,
  ValidationException,
} from '../../../../_shared/domain/exception';
import { IProjectResponse } from '../../../domain/project/project.entity';
import { ProjectMapper } from '../project.mapper';
import { IProjectRepository } from '../../../../../modules/project/domain/project.repository.interface';
import { UpdateProjectInput, UpdateProjectSchema } from './edit-project.schema';

@Injectable()
export class EditProjectUseCase {
  constructor(
    @Inject('IProjectRepository')
    private readonly projectRepository: IProjectRepository,
  ) {}

  /**
   * Actualmente quien puede realizar modificaciones sobre un proyecto es el OWNER,
   * por ende, se realiza una única operación contra la BD. En caso de que esta operación
   * se base en el permiso de project:update, habría que realizar una consulta adicional
   * para verificar si el actor tiene el permiso sobre el proyecto.
   *
   * @param id ID del proyecto
   * @param raw Datos de entrada para actualizar el proyecto
   * @param actorId ID del usuario que realiza la acción
   * @returns
   */
  async execute(
    id: string,
    raw: UpdateProjectInput,
    actorId: string,
  ): Promise<IProjectResponse> {
    const { data: input, error } = z.safeParse(UpdateProjectSchema, raw);
    if (error) throw ValidationException.fromZod(error);

    const changes = {};
    for (const [key, value] of Object.entries(input)) {
      if (value) changes[key] = value;
    }

    if (Object.keys(changes).length === 0) {
      throw new AppException('No se proporcionaron campos para actualizar');
    }

    const updatedProject = await this.projectRepository.updateByIdAndOwnerId(
      id,
      actorId,
      changes,
    );
    if (!updatedProject) throw new AppException('Proyecto no encontrado');

    return ProjectMapper.toResponse(updatedProject);
  }
}
