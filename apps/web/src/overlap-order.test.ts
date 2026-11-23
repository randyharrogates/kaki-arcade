import { expect, it, vi } from 'vitest';
import { h, render } from 'preact';
import { Overlap } from './Overlap';

/** Minimal DOM records actual Preact insertion/removal, without a browser runner. */
class Node {
  childNodes: Node[] = [];
  parentNode: Node | null = null;
  style = {};
  animate() { return { cancel() { /* Animation remains in flight. */ }, onfinish: null }; }
  remove() { this.parentNode?.removeChild(this); }
  attributes = new Map<string, string>();
  constructor(public localName: string, public nodeType = 1, public data = '') {}
  get firstChild(): Node | null { return this.childNodes[0] ?? null; }
  get nextSibling(): Node | null { return this.parentNode?.childNodes[(this.parentNode.childNodes.indexOf(this)) + 1] ?? null; }
  insertBefore(node: Node, before: Node | null) {
    node.parentNode?.removeChild(node);
    this.childNodes.splice(before ? this.childNodes.indexOf(before) : this.childNodes.length, 0, node);
    node.parentNode = this;
    return node;
  }
  appendChild(node: Node) { return this.insertBefore(node, null); }
  removeChild(node: Node) { this.childNodes.splice(this.childNodes.indexOf(node), 1); node.parentNode = null; return node; }
  setAttribute(name: string, value: string) { this.attributes.set(name, value); }
  removeAttribute(name: string) { this.attributes.delete(name); }
}

it('PERF-001 promotion never detaches or reinserts the game DOM layer', async () => {
  vi.stubGlobal('location', { search: '' });
  vi.stubGlobal('document', {
    createElementNS: (_namespace: string, name: string) => new Node(name),
    createTextNode: (text: string) => new Node('', 3, text),
  });
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  const root = new Node('root');
  const update = (identity: string) => { render(h(Overlap, {
    fade: true, surface: true, identity,
    prepared: identity === 'game' ? { identity: 'results', content: 'preview' } : undefined,
    children: identity,
  }), root); };
  try {
    update('game');
    const overlap = root.firstChild;
    if (!overlap) throw new Error('Missing overlap');
    const before = [...overlap.childNodes];
    expect(before).toHaveLength(2);
    const insert = vi.spyOn(overlap, 'insertBefore');
    const remove = vi.spyOn(overlap, 'removeChild');
    update('results');
    await Promise.resolve();
    expect(overlap.childNodes).toEqual(before);
    expect(insert.mock.calls.some(([node]) => node === before[0])).toBe(false);
    expect(remove.mock.calls.some(([node]) => node === before[0])).toBe(false);
  } finally {
    render(null, root);
    vi.unstubAllGlobals();
  }
});
