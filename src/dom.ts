import type { PositionedLine } from './text-layout.ts'

const pool: HTMLSpanElement[] = []
let activeCount = 0
let stageEl: HTMLElement

export function initDom(stage: HTMLElement, font: string, lineHeight: number): void {
  stageEl = stage
  // Pre-allocate span pool
  for (let i = 0; i < 300; i++) {
    const span = document.createElement('span')
    span.className = 'line'
    span.style.font = font
    span.style.lineHeight = `${lineHeight}px`
    span.style.display = 'none'
    stage.appendChild(span)
    pool.push(span)
  }
}

export function renderLines(lines: PositionedLine[]): void {
  // Grow pool if needed
  while (pool.length < lines.length) {
    const span = document.createElement('span')
    span.className = 'line'
    span.style.display = 'none'
    stageEl.appendChild(span)
    pool.push(span)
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
