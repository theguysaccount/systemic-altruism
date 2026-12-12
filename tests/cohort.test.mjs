import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {causeAnchor,cohortIndex,profileDescription} from '../scripts/pages/cohort.mjs';

const {charities} = JSON.parse(await readFile(new URL('../data/charities.json', import.meta.url), 'utf8'));
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

test('each real profile has one static link under a reachable, unique cause', () => {
  const order = charities.map(c => c.id);
  const html = cohortIndex(charities, esc);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  assert.equal(ids.length, new Set(charities.map(c => c.category)).size + 1);
  for (const [,anchor] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(anchor));
  const links = [...html.matchAll(/href="\/charities\/([^/]+)\/"/g)].map(m => m[1]);
  assert.deepEqual(links.sort(), [...order].sort());
  for (const c of charities) {
    const section = html.split('id="' + causeAnchor(c.category) + '"')[1].split('</section>')[0];
    assert.ok(section.includes('href="/charities/' + c.id + '/"'));
  }
  assert.deepEqual(charities.map(c => c.id), order);
});

test('profile snippets use existing summaries with the assessment caveat', () => {
  assert.equal(profileDescription({summary:'  Local\n fund.  '}), 'Preliminary assessment. Local fund.');
  for (const c of charities) {
    assert.ok(profileDescription(c).startsWith('Preliminary assessment. '));
    assert.ok(profileDescription(c).length > 'Preliminary assessment. '.length);
  }
});

test('cause lists escape text and sort by name without ranking', () => {
  const html = cohortIndex([
    {category:'Water & health',id:'z',name:'Z <a>',externalEvaluator:'A & B'},
    {category:'Water & health',id:'a',name:'Alpha'}
  ], esc);
  assert.ok(html.includes('Water &amp; health (2)'));
  assert.ok(html.includes('A &amp; B'));
  assert.ok(html.indexOf('Alpha') < html.indexOf('Z &lt;a&gt;'));
});
