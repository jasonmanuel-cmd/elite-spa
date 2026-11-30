import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { home } from '../build/home.mjs';

test('workmanship stays useful without approved proof; approved stills are usable with and without the slider', () => {
  assert.doesNotMatch(home({}), /class="proof-pair"|<blockquote/);
  assert.match(home({}), /Showroom concept/);
  const pair = {before:'/before.webp', after:'/after.webp', vehicle:'Test car', panel:'hood', service:'Correction'};
  const dom = new JSDOM(home({pair}), {runScripts:'outside-only'});
  const doc = dom.window.document;
  assert.equal(doc.querySelectorAll('.proof-pair img').length,2);
  assert.ok(doc.querySelector('.proof-controls').hidden);
  dom.window.matchMedia = () => ({ matches:true, addEventListener(){} });
  dom.window.eval(readFileSync(new URL('../assets/js/showroom.js',import.meta.url),'utf8'));
  const proof = doc.querySelector('.job-proof');
  doc.querySelector('[data-pos="0"]').click();
  assert.equal(proof.style.getPropertyValue('--split'),'0%');
  doc.querySelector('[data-stills]').click();
  assert.ok(!proof.classList.contains('comparing'));
  doc.querySelector('[data-pos="100"]').click();
  assert.ok(proof.classList.contains('comparing'));
  assert.equal(doc.querySelector('input[type=range]').getAttribute('aria-valuetext'),'100% before visible');
  dom.window.close();
});
