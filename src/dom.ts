import type { PositionedLine } from './text-layout.ts'

const pool: HTMLSpanElement[] = []
let activeCount = 0
let stageEl: HTMLElement
let poolFont: string
let poolLineHeight: number

function createSpan(): HTMLSpanElement {
  const span = document.createElement('span')
  span.className = 'line'
  span.style.font = poolFont
  span.style.lineHeight = `${poolLineHeight}px`
  span.style.display = 'none'
  stageEl.appendChild(span)
  return span
}

export function initDom(stage: HTMLElement, font: string, lineHeight: number): void {
  stageEl = stage
  poolFont = font
  poolLineHeight = lineHeight
  for (let i = 0; i < 300; i++) {
    pool.push(createSpan())
  }
}

export function renderLines(lines: PositionedLine[]): void {
  while (pool.length < lines.length) {
    pool.push(createSpan())
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const span = pool[i]
    span.textContent = line.text
    span.style.transform = `translate(${Math.round(line.x)}px, ${Math.round(line.y)}px)`
    span.style.display = ''
  }

  // Hide unused spans
  for (let i = lines.length; i < activeCount; i++) {
    pool[i].style.display = 'none'
  }

  activeCount = lines.length
}
