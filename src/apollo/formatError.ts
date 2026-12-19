import { ApolloServerOptions, BaseContext } from '@apollo/server';
import { GraphQLError } from 'graphql';
import { ErrorCode } from '../core/shared/domain/error-code';
import { AppException } from '../core/shared/domain/exception';

/**
 * Normaliza el código de error a un mensaje humanamente legible.
 * @param code
 */
const normalizeCode = (code: string) => {
  const words = code.toLowerCase().split('_');
  const firstWordSplited = words[0].split('');
  firstWordSplited[0] = firstWordSplited[0].toUpperCase();
  words[0] = firstWordSplited.join('');
  return words.join(' ');
};

/**
 * Filtro de errores.
 * https://www.apollographql.com/docs/apollo-server/data/errors#masking-and-logging-errors
 * https://www.apollographql.com/docs/apollo-server/data/errors#built-in-error-codes
 */
const formatError: ApolloServerOptions<BaseContext>['formatError'] = (
  _formattedError,
  error,
) => {
  if (error instanceof GraphQLError && error.cause instanceof AppException) {
    const exception = error.cause;

    return {
      message: normalizeCode(exception.code),
      extensions: {
        code: exception.code,
        ...exception.meta,
      },
    };
  }

  const code = ErrorCode.UNEXPECTED_ERROR;
  return {
    message: normalizeCode(code),
    extensions: { code },
  };
};

export default formatError;
