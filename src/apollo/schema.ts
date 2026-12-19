import 'graphql-import-node';
import { makeExecutableSchema } from '@graphql-tools/schema';
import {
  identityResolver,
  identityTypeDef,
} from '../modules/identity/infrastructure/graphql';

/* import {
  resolver as projectResolver,
  typeDef as projectTypeDef,
} from '../core/project/infrastructure/project/graphql'; */

const schema = makeExecutableSchema({
  resolvers: [identityResolver /* projectResolver */],
  typeDefs: [identityTypeDef /* projectTypeDef */],
});

export default schema;
