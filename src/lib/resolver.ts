import { AST, Call, ImplicitReceiver, PropertyRead } from '@angular/compiler';
import { PropertyNameResolver } from '@jsverse/utils';

export function isAnyCast({ receiver, args }: Call) {
  return (
    receiver instanceof PropertyRead &&
    receiver.receiver instanceof ImplicitReceiver &&
    receiver.name === '$any' &&
    args.length === 1
  );
}

/**
 * `$any()` only affects type checking, so the stream name is resolved from its
 * argument. Otherwise, every `$any(...) | async` would be named `$any`.
 */
export class StreamNameResolver extends PropertyNameResolver {
  hasAnyCast = false;

  override visitCall(ast: Call, context: unknown): AST | void {
    if (isAnyCast(ast)) {
      this.hasAnyCast = true;
      return this.visit(ast.args[0], context);
    }

    return super.visitCall(ast, context);
  }
}
