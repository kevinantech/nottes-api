import { requireAuth } from '../../../../apollo/middleware/requireAuth';
import { container } from '../../../../di/container';
import { Resolvers } from '../../../../types/__generated__/graphql';
import { GetProfile } from '../../application/get-profile/get-profile.uc';
import { LoginUser } from '../../application/login-user/login-user.uc';
import { RegisterUser } from '../../application/register-user/register-user.uc';
import { UpdateProfile } from '../../application/update-profile/update-profile.uc';

const service = {
  register: container.resolve(RegisterUser),
  loginUser: container.resolve(LoginUser),
  getProfile: container.resolve(GetProfile),
  updateProfile: container.resolve(UpdateProfile),
};

const identityResolver: Resolvers = {
  Query: {
    me: requireAuth((parent, args, context) => {
      return service.getProfile.execute(context.user.id);
    }),
  },
  Mutation: {
    loginUser: (parent, args) => service.loginUser.execute(args),

    registerUser: async (parent, args) => {
      await service.register.execute(args);
      return true;
    },

    updateProfile: requireAuth((parent, args, context) => {
      return service.updateProfile.execute(context.user.id, args);
    }),
  },
};

export default identityResolver;

