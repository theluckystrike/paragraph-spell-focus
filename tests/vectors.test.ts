import { describe, expect, it } from 'vitest';
import { spellFocusRange } from '../src/core/index';
import vectors from './vectors/paragraph-spell-focus.json';

describe('spelling focus boundaries', () => {
 for (const c of vectors.cases) it(c.name, () => {
  const [text, pos, scope] = c.args;
  expect(spellFocusRange(text as string, pos as number, scope as 'paragraph' | 'section')).toEqual(c.expected);
 });
 it('limits section scans in a large note', () => {
  const text = '# Header\n\n' + 'text\n'.repeat(400001);
  const range = spellFocusRange(text, 2, 'section');
  expect(range).toEqual({ from: 0, to: 8 });
 });
 it('handles null, NaN, BOM, CRLF frontmatter, and unclosed horizontal rules defensively', () => {
  expect(spellFocusRange(null as unknown as string, 0, 'paragraph')).toEqual({ from: 0, to: 0 });
  expect(spellFocusRange('alpha\n\nbeta', Number.NaN, 'paragraph')).toEqual({ from: 0, to: 5 });
  expect(spellFocusRange('alpha\n\nbeta', Number.POSITIVE_INFINITY, 'paragraph')).toEqual({ from: 0, to: 5 });
  expect(spellFocusRange('\uFEFF# One\r\nbody\r\n# Two\r\nmore', 8, 'section')).toEqual({ from: 0, to: 13 });
  expect(spellFocusRange('\uFEFF---\r\n# fake\r\n---\r\nbody\r\n# Real\r\nmore', 20, 'section')).toEqual({ from: 0, to: 24 });
  expect(spellFocusRange('---\n# Real\nbody\n# Next\nmore', 12, 'section')).toEqual({ from: 4, to: 15 });
 });
});
