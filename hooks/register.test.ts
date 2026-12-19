import { expect, test } from 'claude-code/testing'

import { labelWords } from './register'

// The kit raises no `ui.key`, so the trigger itself is tried in a session;
// these hold what the labels are.

test('each word gets a home-row label at its first character', () => {
  expect(labelWords("fix the dragon's fight_loop")).toEqual([
    { label: 'a', offset: 0 },
    { label: 's', offset: 4 },
    { label: 'd', offset: 8 },
    { label: 'f', offset: 15 },
    { label: 'g', offset: 17 },
  ])
  expect(labelWords('  \n ...')).toEqual([])
})

test('more words than keys get two-key labels, none a prefix of another', () => {
  const targets = labelWords(Array.from({ length: 40 }, (_, i) => `w${i}`).join(' '))
  const labels = targets.map(t => t.label)

  expect(targets.length).toBe(40)
  expect(labels.every(l => l.length === 2)).toBe(true)
  expect(new Set(labels).size).toBe(40)
  expect(labels.slice(0, 2)).toEqual(['aa', 'as'])
  expect(labels[26]).toBe('sa')
})
