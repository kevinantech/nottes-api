import { requireAuth } from '../../../../apollo/middleware/requireAuth';
import { Resolvers } from '../../../../types/__generated__/graphql';
import { container } from '../../../../di/container';
import { CreateProject } from '../../application/create-project/create-project.uc';
import { EditProject } from '../../application/edit-project/edit-project.uc';

const projectResolver: Resolvers = {
  Mutation: {
    createProject: requireAuth((parent, args, ctx) =>
      container.resolve(CreateProject).execute(ctx.session.userId, args),
    ),

    editProject: requireAuth((parent, args, ctx) =>
      container.resolve(EditProject).execute(ctx.session.userId, args),
    ),
  },
};

export default projectResolver;
