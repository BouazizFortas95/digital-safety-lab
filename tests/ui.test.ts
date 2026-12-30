import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

/* The clock of a mission redraws the panels every second. A component made inside another one is a new
   component each time, so React throws its buttons away: the focus is lost and a click can go missing. */
test('no component is made inside another component', () => {
  const inner = /^\s+(?:const|let|function) [A-Z]\w*\s*(?:=\s*(?:memo\()?)?\(|, [A-Z]\w* = \(\{/;
  expect(inner.test('  const Row = ({ id }) => <li />;')).toBe(true); expect(inner.test('const Row = ({ id }) => <li />;')).toBe(false);
  for (const dir of ['src/ui', 'src/scene']) for (const f of readdirSync(dir).filter((x) => x.endsWith('.tsx'))) readFileSync(`${dir}/${f}`, 'utf8').split('\n').forEach((line, i) => expect(inner.test(line), `${dir}/${f}:${i + 1} ${line.trim().slice(0, 60)}`).toBe(false));
});
