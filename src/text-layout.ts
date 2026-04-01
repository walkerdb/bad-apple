import {
  prepareWithSegments,
  layoutNextLine,
  type LayoutCursor,
  type PreparedTextWithSegments,
} from '@chenglou/pretext'
import type { Interval } from './matte.ts'

export type PositionedLine = {
  x: number
  y: number
  text: string
  width: number
}

let prepared: PreparedTextWithSegments

const MIN_SLOT_WIDTH = 24
const START_CURSOR: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 }

export function initText(sourceCode: string, font: string): void {
  prepared = prepareWithSegments(sourceCode, font)
}

export function layoutFrame(
  slotsByRow: Interval[][],
  stageHeight: number,
  lineHeight: number,
): PositionedLine[] {
  const lines: PositionedLine[] = []
  // Always start from the beginning — text is deterministic based on shape,
  // so static matte regions produce stable text.
  let cursor: LayoutCursor = { ...START_CURSOR }

  for (let row = 0; row < slotsByRow.length; row++) {
    const y = row * lineHeight
    if (y + lineHeight > stageHeight) break

    const slots = slotsByRow[row]
    for (const slot of slots) {
      const width = slot.right - slot.left
      if (width < MIN_SLOT_WIDTH) continue

      let line = layoutNextLine(prepared, cursor, width)
      if (line === null) {
        cursor = { ...START_CURSOR }
        line = layoutNextLine(prepared, cursor, width)
        if (line === null) continue
      }

      lines.push({ x: slot.left, y, text: line.text, width: line.width })
      cursor = line.end
    }
  }

  return lines
}
