import 'graphql-import-node';
import { makeExecutableSchema } from '@graphql-tools/schema';
import {
  identityResolver,
  identityTypeDef,
} from '../modules/identity/infrastructure/graphql';

const schema = makeExecutableSchema({
  resolvers: [identityResolver],
  typeDefs: [identityTypeDef],
});

export default schema;
