import assert from 'node:assert/strict';
import { test } from 'node:test';
import { avatarFilename, avatarSvg, characters, defaultLook, randomLook, wardrobe } from '../src/wardrobe.ts';

test('every combination produces distinct square SVG artwork for each character', () => {
  const results = new Set();
  for (const character of characters) {
    for (const outfit of wardrobe.outfit.keys()) {
      for (const accessory of wardrobe.accessory.keys()) {
        for (const backdrop of wardrobe.backdrop.keys()) {
          const svg = avatarSvg(character, { outfit, accessory, backdrop });
          assert.match(svg, /^<svg[^>]+width="512" height="512" viewBox="0 0 512 512">/);
          assert.match(svg, /<\/svg>$/);
          assert.equal(svg.includes('M0 0h512v512H0z'), wardrobe.backdrop[backdrop].name !== 'Transparent');
          assert.ok(!results.has(svg));
          results.add(svg);
        }
      }
    }
  }
  assert.equal(results.size, 432);
});

test('randomize changes every category without mutating or exceeding the wardrobe', () => {
  for (const rng of [() => 0, () => 0.5, () => 0.999999]) {
    const prior = { outfit: 5, accessory: 0, backdrop: 2 };
    const next = randomLook(prior, rng);
    for (const category of Object.keys(wardrobe)) {
      assert.notEqual(next[category], prior[category]);
      assert.ok(wardrobe[category][next[category]]);
    }
    assert.deepEqual(prior, { outfit: 5, accessory: 0, backdrop: 2 });
  }
});

test('default is classic/no accessory and export names are safe and distinct', () => {
  assert.equal(wardrobe.outfit[defaultLook.outfit].name, 'Classic');
  assert.equal(wardrobe.accessory[defaultLook.accessory].name, 'None');
  assert.deepEqual(characters.map(avatarFilename), ['pucca-avatar.png', 'garu-avatar.png']);
});
