export type Interval = {
  left: number
  right: number
}

const MATTE_WIDTH = 160
const MATTE_HEIGHT = 120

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

export function sampleMatteFrame(
  video: HTMLVideoElement,
  numTextRows: number,
  stageWidth: number,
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

    // Count dark pixels per column in this band
    const darkCount = new Uint8Array(MATTE_WIDTH)
    for (let y = matteYStart; y < matteYEnd; y++) {
      for (let x = 0; x < MATTE_WIDTH; x++) {
        const idx = (y * MATTE_WIDTH + x) * 4
        if (pixels[idx] < 128) {
          darkCount[x]++
        }
      }
    }

    // A column is a text slot if majority of pixels are dark
    const threshold = bandHeight / 2

    // Scan for dark runs → text slots
    const intervals: Interval[] = []
    let runStart = -1
    for (let x = 0; x <= MATTE_WIDTH; x++) {
      const isDark = x < MATTE_WIDTH && darkCount[x] >= threshold
      if (isDark) {
        if (runStart === -1) runStart = x
      } else if (runStart !== -1) {
        intervals.push({
          left: (runStart / MATTE_WIDTH) * stageWidth,
          right: (x / MATTE_WIDTH) * stageWidth,
        })
        runStart = -1
      }
    }

    slotsByRow.push(intervals)
  }

  return slotsByRow
}
