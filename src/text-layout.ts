import type { Interval } from './matte.ts'

export type PositionedLine = {
  x: number
  y: number
  text: string
  width: number
}

let sourceText: string
let charWidth: number

const MIN_SLOT_WIDTH = 24

export function initText(sourceCode: string, font: string): void {
  // Repeat source text enough to never exhaust during a single frame
  let text = sourceCode
  while (text.length < 100_000) {
    text += ' ' + sourceCode
  }
  sourceText = text

  // Measure monospace character width
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  ctx.font = font
  charWidth = ctx.measureText('M').width
}

export function layoutFrame(
  slotsByRow: Interval[][],
  contentHeight: number,
  lineHeight: number,
  offsetY: number = 0,
): PositionedLine[] {
  const lines: PositionedLine[] = []
  let pos = 0

  for (let row = 0; row < slotsByRow.length; row++) {
    if (row * lineHeight + lineHeight > contentHeight) break
    const y = offsetY + row * lineHeight

    const slots = slotsByRow[row]
    for (const slot of slots) {
      const width = slot.right - slot.left
      if (width < MIN_SLOT_WIDTH) continue

      const numChars = Math.floor(width / charWidth)
      if (numChars < 1) continue

      // Wrap position if needed
      if (pos + numChars > sourceText.length) {
        pos = 0
      }

      const text = sourceText.slice(pos, pos + numChars)
      pos += numChars

      lines.push({ x: slot.left, y, text, width: numChars * charWidth })
    }
  }

  return lines
}
