import type { EngineInterface, PromptDecoration, Register } from 'claude-code'

// Home row first, as avy does: the nearest keys label the first words.
const KEYS = 'asdfghjklqwertyuiopzxcvbnm'
const WORD = /[\p{L}\p{N}_]+/gu

type Target = { label: string; offset: number }
type Jump = { text: string; targets: Target[]; typed: string }

// The labels on show, if any. A reload starts it over, which is right: the
// reload also drops what was painted.
let jump: Jump | null = null

export const labelWords = (text: string): Target[] => {
  const offsets = [...text.matchAll(WORD)].map(m => m.index)
  const isLong = offsets.length > KEYS.length
  const max = isLong ? KEYS.length * KEYS.length : KEYS.length

  return offsets.slice(0, max).map((offset, i) => ({
    offset,
    label: isLong
      ? KEYS[Math.floor(i / KEYS.length)]! + KEYS[i % KEYS.length]!
      : KEYS[i]!,
  }))
}

const decorate = (j: Jump): PromptDecoration[] => [
  { start: 0, end: j.text.length, dimColor: true },
  ...j.targets
    .filter(t => t.label.startsWith(j.typed))
    .map(t => ({
      start: t.offset,
      end: t.offset,
      virtualText: t.label.slice(j.typed.length),
      color: 'warning' as const,
      bold: true,
      dimColor: false,
    })),
]

function paint($: EngineInterface, j: Jump) {
  return $.prompt.paint({ text: j.text, decorations: decorate(j) })
}

function stop($: EngineInterface) {
  jump = null
  void $.prompt.paint({ decorations: [] })
}

async function start($: EngineInterface) {
  const { text } = await $.prompt.read()
  const targets = labelWords(text)

  if (targets.length === 0) {
    return
  }

  const j: Jump = { text, targets, typed: '' }
  jump = j
  const { isPainted } = await paint($, j)

  if (!isPainted && jump === j) {
    jump = null
  }
}

export const register: Register = on => {
  jump = null

  on('ui.key', { component: 'Prompt', key: ['escape', 'ctrl+x j'] }, ($, e, next) => {
    const isTrigger = e.key !== 'escape' || e.shift === true

    if (jump !== null) {
      // Any escape leaves the labels; the trigger pressed again does too.
      stop($)

      return {}
    }

    if (!isTrigger) {
      return next(e)
    }

    // The key is answered within 50 ms: the labels follow on their own.
    void start($)

    return {}
  })

  on('prompt.edit', ($, e, next) => {
    const j = jump

    if (j === null) {
      return next(e)
    }

    const typed = j.typed + e.inputText.toLowerCase()
    const isLabelKey =
      e.text === j.text &&
      e.start === e.end &&
      e.inputText !== '' &&
      [...e.inputText.toLowerCase()].every(c => KEYS.includes(c))

    if (!isLabelKey) {
      // A move, a deletion, a paste or another character: avy's "no such
      // candidate". Typed text is swallowed with the labels, the rest goes on.
      stop($)

      return e.inputText.length === 1 && e.text === j.text
        ? { text: e.text, cursor: e.cursor }
        : next(e)
    }

    const hit = j.targets.find(t => t.label === typed)

    if (hit !== undefined) {
      stop($)

      return { text: e.text, cursor: hit.offset }
    }

    if (j.targets.some(t => t.label.startsWith(typed))) {
      j.typed = typed
      void paint($, j)
    } else {
      stop($)
    }

    return { text: e.text, cursor: e.cursor }
  })

  on('prompt.change', ($, e, next) => {
    if (jump !== null && e.text !== jump.text) {
      stop($)
    }

    return next(e)
  })
}
