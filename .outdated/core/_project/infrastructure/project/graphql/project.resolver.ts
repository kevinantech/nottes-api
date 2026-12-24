import { container } from 'tsyringe';
import { Resolvers } from '../../../../../types/__generated__/graphql';
import { CreateProjectUseCase } from '../../../../../modules/project/application/create-project/create-project.uc';
import { EditProjectUseCase } from '../../../../../modules/project/application/edit-project/edit-project.uc';
import { requireAuth } from '../../../../../apollo/middleware/requireAuth';

const createProjectUseCase = container.resolve(CreateProjectUseCase);
const editProjectUseCase = container.resolve(EditProjectUseCase);

const resolver: Resolvers = {
  Mutation: {
    createProject: requireAuth((parent, args, context) => {
      return createProjectUseCase.execute(args, context.user.id);
    }),
    editProject: requireAuth((parent, args, context) => {
      return editProjectUseCase.execute(args.id, args, context.user.id);
    }),
  },
};

export default resolver;

