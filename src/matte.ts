export type Interval = {
  left: number
  right: number
}

const VIDEO_ASPECT = 4 / 3
const MATTE_WIDTH = 480
const MATTE_HEIGHT = 360

let matteCanvas: HTMLCanvasElement
let matteCtx: CanvasRenderingContext2D

export function initMatte(): void {
  matteCanvas = document.createElement('canvas')
  matteCanvas.width = MATTE_WIDTH
  matteCanvas.height = MATTE_HEIGHT
  matteCanvas.style.display = 'none'
  document.body.appendChild(matteCanvas)
  matteCtx = matteCanvas.getContext('2d', { willReadFrequently: true })!
}

// Returns the content area (letterboxed to 4:3) so text is positioned correctly
export function getContentRect(stageWidth: number, stageHeight: number) {
  const stageAspect = stageWidth / stageHeight
  let contentWidth: number, contentHeight: number, offsetX: number, offsetY: number
  if (stageAspect > VIDEO_ASPECT) {
    // Viewport is wider than 4:3 — pillarbox (black bars on sides)
    contentHeight = stageHeight
    contentWidth = stageHeight * VIDEO_ASPECT
    offsetX = (stageWidth - contentWidth) / 2
    offsetY = 0
  } else {
    // Viewport is taller than 4:3 — letterbox (black bars top/bottom)
    contentWidth = stageWidth
    contentHeight = stageWidth / VIDEO_ASPECT
    offsetX = 0
    offsetY = (stageHeight - contentHeight) / 2
  }
  return { contentWidth, contentHeight, offsetX, offsetY }
}

export function sampleMatteFrame(
  video: HTMLVideoElement,
  numTextRows: number,
  contentWidth: number,
  offsetX: number,
): Interval[][] {
  matteCtx.drawImage(video, 0, 0, MATTE_WIDTH, MATTE_HEIGHT)
  const imageData = matteCtx.getImageData(0, 0, MATTE_WIDTH, MATTE_HEIGHT)
  const pixels = imageData.data

  const slotsByRow: Interval[][] = []
  const rowsPerTextLine = MATTE_HEIGHT / numTextRows

  for (let row = 0; row < numTextRows; row++) {
    const matteYStart = Math.floor(row * rowsPerTextLine)
    const matteYEnd = Math.min(MATTE_HEIGHT, Math.floor((row + 1) * rowsPerTextLine))
    const bandHeight = matteYEnd - matteYStart

    const darkCount = new Uint8Array(MATTE_WIDTH)
    for (let y = matteYStart; y < matteYEnd; y++) {
      for (let x = 0; x < MATTE_WIDTH; x++) {
        const idx = (y * MATTE_WIDTH + x) * 4
        if (pixels[idx] < 140) {
          darkCount[x]++
        }
      }
    }

    const threshold = bandHeight / 2

    const intervals: Interval[] = []
    let runStart = -1
    for (let x = 0; x <= MATTE_WIDTH; x++) {
      const isDark = x < MATTE_WIDTH && darkCount[x] >= threshold
      if (isDark) {
        if (runStart === -1) runStart = x
      } else if (runStart !== -1) {
        if (x - runStart >= 3) {
          intervals.push({
            left: offsetX + (runStart / MATTE_WIDTH) * contentWidth,
            right: offsetX + (x / MATTE_WIDTH) * contentWidth,
          })
        }
        runStart = -1
      }
    }

    slotsByRow.push(intervals)
  }

  return slotsByRow
}
