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
let globalCursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 }

const MIN_SLOT_WIDTH = 24

export function initText(sourceCode: string, font: string): void {
  prepared = prepareWithSegments(sourceCode, font)
}

export function layoutFrame(
  slotsByRow: Interval[][],
  stageHeight: number,
  lineHeight: number,
): PositionedLine[] {
  const lines: PositionedLine[] = []
  let cursor = globalCursor

  for (let row = 0; row < slotsByRow.length; row++) {
    const y = row * lineHeight
    if (y + lineHeight > stageHeight) break

    const slots = slotsByRow[row]
    for (const slot of slots) {
      const width = slot.right - slot.left
      if (width < MIN_SLOT_WIDTH) continue

      let line = layoutNextLine(prepared, cursor, width)
      if (line === null) {
        // Text exhausted, wrap cursor
        cursor = { segmentIndex: 0, graphemeIndex: 0 }
        line = layoutNextLine(prepared, cursor, width)
        if (line === null) continue
      }

      lines.push({ x: slot.left, y, text: line.text, width: line.width })
      cursor = line.end
    }
  }

  globalCursor = cursor
  return lines
}
