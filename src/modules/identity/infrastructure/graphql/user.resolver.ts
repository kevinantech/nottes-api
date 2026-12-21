import { requireAuth } from '../../../../apollo/middleware/requireAuth';
import { container } from '../../../../di/container';
import { Resolvers } from '../../../../types/__generated__/graphql';
import { GetProfile } from '../../application/get-profile/get-profile.uc';
import { SignIn } from '../../application/sign-in/sign-in.uc';
import { SignUp } from '../../application/sign-up/sign-up.uc';
import { UpdateProfile } from '../../application/update-profile/update-profile.uc';

const service = {
  signUp: container.resolve(SignUp),
  signIn: container.resolve(SignIn),
  getProfile: container.resolve(GetProfile),
  updateProfile: container.resolve(UpdateProfile),
};

const identityResolver: Resolvers = {
  Query: {
    me: requireAuth((parent, args, context) => {
      return service.getProfile.execute(context.session?.userId);
    }),
  },
  Mutation: {
    signIn: (parent, args) => service.signIn.execute(args),
    signUp: (parent, args) => service.signUp.execute(args),

    updateProfile: requireAuth((parent, args, context) => {
      return service.updateProfile.execute(context.session.userId, args);
    }),
  },
};

export default identityResolver;

