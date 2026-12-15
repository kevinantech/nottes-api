import 'graphql-import-node';
import { makeExecutableSchema } from '@graphql-tools/schema';
import {
  resolver as userResolver,
  typeDef as userTypeDef,
} from '../core/identity/infrastructure/graphql';

import {
  resolver as projectResolver,
  typeDef as projectTypeDef,
} from '../core/project/infrastructure/project/graphql';

const schema = makeExecutableSchema({
  resolvers: [userResolver, projectResolver],
  typeDefs: [userTypeDef, projectTypeDef],
});

export default schema;
