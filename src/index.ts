import 'reflect-metadata'; // No remover, el contenedor de dependencias depende de él.
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import dotenv from 'dotenv';
import { createContext } from './apollo/context';
import formatError from './apollo/formatError';
import { errorLoggerPlugin } from './apollo/plugin';
import schema from './apollo/schema';
import { connectDatabase } from './config/database';
import { env } from './config/env';
dotenv.config();

/**
 * Getting Started
 * https://www.apollographql.com/docs/apollo-server/getting-started
 */
const bootstrap = async () => {
  connectDatabase();
  const server = new ApolloServer({
    schema,
    plugins: [errorLoggerPlugin],
    formatError,
  });

  const { url } = await startStandaloneServer(server, {
    listen: { port: parseInt(env.APP_PORT) },
    context: createContext,
  });
  console.log(`🚀  Server ready at: ${url}`);
};
bootstrap();

