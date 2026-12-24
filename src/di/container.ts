import { container } from 'tsyringe';
import {
  SESSION_ISSUER_TOKEN,
  SESSION_VERIFIER_TOKEN,
} from '../modules/identity/domain/session';
import { USER_REPOSITORY_TOKEN } from '../modules/identity/domain/user.repository.interface';
import { SessionService } from '../modules/identity/infrastructure/session';
import { UserRepository } from '../modules/identity/infrastructure/user.repository';
import { PROJECT_REPOSITORY_TOKEN } from '../modules/project/domain/project.repository.interface';
import { ProjectRepository } from '../modules/project/infrastructure/project.repository';

container.registerSingleton(USER_REPOSITORY_TOKEN, UserRepository);
container.registerSingleton(SESSION_ISSUER_TOKEN, SessionService);
container.register(SESSION_VERIFIER_TOKEN, { useToken: SESSION_ISSUER_TOKEN });
container.registerSingleton(PROJECT_REPOSITORY_TOKEN, ProjectRepository);
/* container.registerSingleton('IMemberRepository', MemberRepository);
container.registerSingleton('ITaskRepository', TaskRepository);
container.registerSingleton('ProjectAccessService', ProjectAccessService);
container.registerSingleton('IUnitOfWork', MongoUnitOfWork);
 */
export { container };
