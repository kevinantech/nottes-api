import { ErrorCode } from '../../core/shared/domain/error-code';
import { AppException } from '../../core/shared/domain/exception';
import type { ResolverFn } from '../../types/__generated__/graphql';
import type { AuthenticatedContext, Context } from '../context';

/**
 * Protege un resolver: solo se ejecuta si la petición trae una sesión válida del contexto.
 * @param resolverFn
 * @returns
 */
export function requireAuth<
  TResult,
  TParent = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
>(
  resolverFn: ResolverFn<TResult, TParent, AuthenticatedContext, TArgs>,
): ResolverFn<TResult, TParent, Context, TArgs> {
  return async (parent, args, context, info) => {
    if (!context.session?.userId)
      throw new AppException(ErrorCode.UNAUTHENTICATED);
    return resolverFn(parent, args, context as AuthenticatedContext, info);
  };
}
