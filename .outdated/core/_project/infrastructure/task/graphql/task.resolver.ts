import { container } from 'tsyringe';
import { requireAuth } from '../../../../../apollo/middleware/requireAuth';
import { Resolvers } from '../../../../../types/__generated__/graphql';
import { AssignTask } from '../../../application/task/assign-task/assign-task.uc';
import { CreateTask } from '../../../application/task/create-task/create-task.uc';
import { GetProjectTasks } from '../../../application/task/get-project-tasks/get-project-tasks.uc';
import { UpdateTask } from '../../../application/task/update-task/update-task.uc';
import { CloseTask } from '../../../application/task/close-task/cloase-task.uc';
import { ReopenTask } from '../../../application/task/reopen-task/reopen-task.uc';
import { DeleteTask } from '../../../application/task/delete-task/delete-task.uc';

const taskResolver: Resolvers = {
  Query: {
    projectTasks: requireAuth((parent, args, ctx) =>
      container.resolve(GetProjectTasks).execute(args, ctx.user.id),
    ),
  },
  Mutation: {
    createtTask: requireAuth((parent, args, ctx) =>
      container.resolve(CreateTask).execute(args, ctx.user.id),
    ),
    updateTask: requireAuth((parent, args, ctx) =>
      container.resolve(UpdateTask).execute(args, ctx.user.id),
    ),
    assignTask: requireAuth((parent, args, ctx) =>
      container.resolve(AssignTask).execute(args, ctx.user.id),
    ),
    closeTask: requireAuth((parent, args, ctx) =>
      container.resolve(CloseTask).execute(args, ctx.user.id),
    ),
    reopenTask: requireAuth((parent, args, ctx) =>
      container.resolve(ReopenTask).execute(args, ctx.user.id),
    ),
    deleteTask: requireAuth((parent, args, ctx) =>
      container.resolve(DeleteTask).execute(args, ctx.user.id),
    ),
  },
};

export { taskResolver };
