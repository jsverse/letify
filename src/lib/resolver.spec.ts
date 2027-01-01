import { ASTWithSource, BindingPipe, Parser, Lexer } from '@angular/compiler';
import { StreamNameResolver } from './resolver';

function resolve(expression: string) {
  const { ast } = new Parser(new Lexer()).parseBinding(
    expression,
    '',
    0
  ) as ASTWithSource;
  const resolver = new StreamNameResolver();
  resolver.visit((ast as BindingPipe).exp, {});

  return resolver.path;
}

describe('StreamNameResolver', () => {
  it.each([
    ['vm.stateA$ | async', 'vm.stateA$'],
    ['$any(vm.stateA$) | async', 'vm.stateA$'],
    ['$any(vm.stateB$) | async', 'vm.stateB$'],
    ['$any(vm).stateA$ | async', 'vm.stateA$'],
    ['$any($any(vm).stateA$) | async', 'vm.stateA$'],
    ['getState$(id) | async', 'getState$'],
  ])('should resolve "%s" to "%s"', (expression, expected) => {
    expect(resolve(expression)).toBe(expected);
  });
});
