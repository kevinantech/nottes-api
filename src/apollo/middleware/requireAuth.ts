import { ErrorCode } from '../../core/shared/domain/error-code';
import { AppException } from '../../core/shared/domain/exception';
import type { ResolverFn } from '../../types/__generated__/graphql';
import type { Context, UserPayload } from '../context';

type AuthedContext = Context & { user: UserPayload };

// TODO: Cambiar la implementación actual del AppException.
export function requireAuth<
  TResult,
  TParent = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
>(
  resolverFn: ResolverFn<TResult, TParent, AuthedContext, TArgs>,
): ResolverFn<TResult, TParent, Context, TArgs> {
  return async (parent, args, context, info) => {
    if (!context.user) throw new AppException(ErrorCode.AUTH_FAILED);
    return resolverFn(parent, args, context as AuthedContext, info);
  };
}
