import assert from 'node:assert/strict'
import { test } from 'node:test'
import { colorName, harmonize, profile } from './color.ts'
import { SAMPLE_ITEMS } from './samples.ts'
import { availability, lookCoreKey, styleLooks, wardrobeNotes } from './stylist.ts'
import { OCCASIONS, WEATHERS, type Brief, type Item } from './types.ts'

const byId = new Map(SAMPLE_ITEMS.map((i) => [i.id, i]))
const briefs: Brief[] = OCCASIONS.flatMap((occasion) => WEATHERS.map((weather) => ({ occasion, weather })))

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 2 ** 32
  }
}

test('harmony rules follow the painter’s wheel', () => {
  assert.equal(harmonize(['#ffffff', '#1b1b1c', '#424245']).kind, 'contrast')
  assert.equal(harmonize(['#424245', '#1b1b1c']).kind, 'tonal')
  assert.equal(harmonize(['#c22d2d', '#ffffff', '#1b1b1c']).kind, 'accent')
  assert.equal(harmonize(['#c22d2d', '#2f7a4a']).kind, 'complementary')
  assert.equal(harmonize(['#2f5fb8', '#e0782c', '#ffffff']).kind, 'complementary')
  assert.equal(harmonize(['#2f5fb8', '#8fb0e6']).kind, 'monochrome')
  assert.equal(harmonize(['#f0d24a', '#e0782c'].reverse()).kind, 'bold')
  assert.ok(harmonize(['#c22d2d', '#2f7a4a']).score > harmonize(['#c22d2d', '#5f3a80', '#f0d24a']).score)
})

test('wardrobe neutrals are recognized', () => {
  for (const hex of ['#f1f1f0', '#1b1b1c', '#22304f', '#b58a5f', '#46342a']) assert.ok(profile(hex).neutral, hex)
  for (const hex of ['#5e1c26', '#5f6642', '#b3c9e8', '#a4522a']) assert.ok(!profile(hex).neutral, hex)
  const named = { '#5e1c26': 'Bordo', '#e8e9eb': 'Oq', '#57593c': 'Zaytun', '#efe6d3': 'Krem', '#b08560': 'Kemel', '#4d3d32': 'Shokolad' }
  for (const [hex, name] of Object.entries(named)) assert.equal(colorName(hex), name)
})

test('the sample wardrobe gives three distinct, complete looks for every brief', () => {
  for (const brief of briefs) {
    for (let seed = 1; seed <= 25; seed++) {
      const looks = styleLooks({ items: SAMPLE_ITEMS, brief, count: 3, rng: seeded(seed) })
      const label = `${brief.occasion} / ${brief.weather}`
      assert.equal(looks.length, 3, label)
      assert.equal(new Set(looks.map(lookCoreKey)).size, 3, label)
      assert.equal(new Set(looks.map((l) => l.title)).size, 3, label)
      for (const look of looks) {
        const cats = look.itemIds.map((id) => byId.get(id)!.category)
        assert.deepEqual(cats.slice(0, 3), ['Top', 'Bottom', 'Shoes'], label)
        assert.equal(new Set(cats).size, cats.length, label)
        if (brief.weather === 'Warm') assert.ok(!cats.includes('Outerwear'), label)
        assert.doesNotMatch(look.why, /undefined/, label)
      }
    }
  }
})

test('gym looks leave tailoring at home', () => {
  const { inPlay } = availability(SAMPLE_ITEMS, { occasion: 'Sport/Gym', weather: 'Mild' })
  for (const id of ['charcoal-trousers', 'brown-loafers', 'oxford-shirt', 'camel-coat']) assert.ok(!inPlay.has(id), id)
})

test('shuffling reaches every combination before repeating one', () => {
  const brief: Brief = { occasion: 'Date Night', weather: 'Mild' }
  const total = availability(SAMPLE_ITEMS, brief).combinations
  const looks = styleLooks({ items: SAMPLE_ITEMS, brief, count: 3, rng: seeded(3) })
  const seen = looks.map(lookCoreKey)
  while (seen.length < total) {
    const [next] = styleLooks({ items: SAMPLE_ITEMS, brief, count: 1, keep: looks.slice(1), seen, rng: seeded(seen.length) })
    looks[0] = next
    seen.push(lookCoreKey(next))
  }
  assert.equal(new Set(seen).size, total)
})

test('small or incomplete wardrobes are handled', () => {
  const brief: Brief = { occasion: 'Office/Work', weather: 'Cold' }
  const noShoes = SAMPLE_ITEMS.filter((i) => i.category !== 'Shoes')
  assert.deepEqual(availability(noShoes, brief).missing, ['Shoes'])
  assert.equal(styleLooks({ items: noShoes, brief, count: 3 }).length, 0)

  const tiny: Item[] = ['burgundy-half-zip', 'black-joggers', 'white-sneakers'].map((id) => byId.get(id)!)
  assert.equal(styleLooks({ items: tiny, brief, count: 3 }).length, 1)
  assert.equal(wardrobeNotes(tiny, brief, 1).length, 3)
})
