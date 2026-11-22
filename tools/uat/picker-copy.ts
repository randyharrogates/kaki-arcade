import ts from 'typescript';

/** PLAT-024: read the phone leader's hint groups from GamePicker, without mounting UI. */
export function phonePickerHintCopy(source: string, expanded: boolean): string[] {
  const file = ts.createSourceFile('picker-route.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let groups: string[] | undefined;
  function visit(node: ts.Node): void {
    if (ts.isJsxElement(node) && node.openingElement.attributes.properties.some(attribute =>
      ts.isJsxAttribute(attribute) && attribute.name.getText(file) === 'class' &&
      attribute.initializer && ts.isStringLiteral(attribute.initializer) && attribute.initializer.text === 'host-hints')) {
      const expression = node.children.find(ts.isJsxExpression)?.expression;
      if (!expression || !ts.isConditionalExpression(expression) || expression.condition.getText(file) !== 'keyboard' || !ts.isJsxFragment(expression.whenFalse)) throw new Error('GamePicker leader hint structure changed');
      groups = expression.whenFalse.children.filter(ts.isJsxElement).map(span => {
        const copy = span.children.find(ts.isJsxExpression)?.expression;
        if (!copy || !ts.isConditionalExpression(copy) || copy.condition.getText(file) !== 'expanded') throw new Error('GamePicker phone hint structure changed');
        const value = expanded ? copy.whenTrue : copy.whenFalse;
        if (!ts.isStringLiteral(value)) throw new Error('GamePicker phone hint is no longer literal copy');
        return value.text;
      });
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  if (!groups?.length) throw new Error('GamePicker phone hints not found');
  return groups;
}
