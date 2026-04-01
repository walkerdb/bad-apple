import { initMatte, sampleMatteFrame } from './matte.ts'
import { initText, layoutFrame } from './text-layout.ts'
import { initDom, renderLines } from './dom.ts'
import { createSyncedMedia, syncVideoToAudio, startPlayback, pausePlayback } from './sync.ts'
import { SOURCE_TEXT } from './source-text.ts'

const FONT = '12px "SF Mono", "Cascadia Code", "Fira Code", Menlo, Consolas, monospace'
const LINE_HEIGHT = 16

async function main(): Promise<void> {
  const stage = document.getElementById('stage')!
  const playBtn = document.getElementById('play-btn')!

  await document.fonts.ready

  console.log('SOURCE_TEXT length:', SOURCE_TEXT.length)
  initMatte()
  initText(SOURCE_TEXT, FONT)
  initDom(stage, FONT, LINE_HEIGHT)
  console.log('init done')

  const { audio, video } = createSyncedMedia(
    '/assets/bad-apple-audio.mp3',
    '/assets/bad-apple-matte.mp4',
  )

  let running = false

  playBtn.addEventListener('click', async () => {
    if (!running) {
      running = true
      playBtn.textContent = '\u23F8 Pause'
      console.log('starting playback...')
      await startPlayback(audio, video)
      console.log('playback started, beginning tick loop')
      requestAnimationFrame(tick)
    } else {
      running = false
      playBtn.textContent = '\u25B6 Play'
      pausePlayback(audio, video)
    }
  })

  audio.addEventListener('ended', () => {
    running = false
    playBtn.textContent = '\u25B6 Play'
  })

  let frameCount = 0
  function tick(): void {
    if (!running) return

    syncVideoToAudio(audio, video)

    const stageWidth = stage.clientWidth
    const stageHeight = stage.clientHeight
    const numRows = Math.floor(stageHeight / LINE_HEIGHT)

    const slotsByRow = sampleMatteFrame(video, numRows, stageWidth)
    const lines = layoutFrame(slotsByRow, stageHeight, LINE_HEIGHT)
    renderLines(lines)

    frameCount++
    if (frameCount % 60 === 1) {
      const totalSlots = slotsByRow.reduce((s, r) => s + r.length, 0)
      console.log(`frame=${frameCount} audioTime=${audio.currentTime.toFixed(2)} videoTime=${video.currentTime.toFixed(2)} videoReady=${video.readyState} rows=${numRows} totalSlots=${totalSlots} lines=${lines.length} stageW=${stageWidth} stageH=${stageHeight}`)
    }

    requestAnimationFrame(tick)
  }
}

main()
