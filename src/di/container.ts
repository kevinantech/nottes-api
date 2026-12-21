import { container } from 'tsyringe';
import { ProjectAccessService } from '../core/project/application/project/project-access.service';
import { MemberRepository } from '../core/project/infrastructure/member/member.repository';
import { ProjectRepository } from '../core/project/infrastructure/project/project.repository';
import { TaskRepository } from '../core/project/infrastructure/task/task.repository';
import { MongoUnitOfWork } from '../core/shared/infrastructure/mongo-unit-of-work';
import {
  SESSION_ISSUER_TOKEN,
  SESSION_VERIFIER_TOKEN,
} from '../modules/identity/domain/session';
import { USER_REPOSITORY_TOKEN } from '../modules/identity/domain/user.repository.interface';
import { SessionService } from '../modules/identity/infrastructure/session';
import { UserRepository } from '../modules/identity/infrastructure/user.repository';

container.registerSingleton(USER_REPOSITORY_TOKEN, UserRepository);
container.registerSingleton(SESSION_ISSUER_TOKEN, SessionService);
container.register(SESSION_VERIFIER_TOKEN, { useToken: SESSION_ISSUER_TOKEN });
container.registerSingleton('IProjectRepository', ProjectRepository);
container.registerSingleton('IMemberRepository', MemberRepository);
container.registerSingleton('ITaskRepository', TaskRepository);
container.registerSingleton('ProjectAccessService', ProjectAccessService);
container.registerSingleton('IUnitOfWork', MongoUnitOfWork);

export { container };
