import { initMatte, sampleMatteFrame, getContentRect } from './matte.ts'
import { initText, layoutFrame } from './text-layout.ts'
import { initDom, renderLines } from './dom.ts'
import { createSyncedMedia, syncVideoToAudio, startPlayback, pausePlayback } from './sync.ts'
import { SOURCE_TEXT } from './source-text.ts'

const FONT = '9px "SF Mono", "Cascadia Code", "Fira Code", Menlo, Consolas, monospace'
const LINE_HEIGHT = 11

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
    `${import.meta.env.BASE_URL}assets/bad-apple-audio.mp3`,
    `${import.meta.env.BASE_URL}assets/bad-apple-matte.mp4`,
  )

  let running = false

  playBtn.addEventListener('click', async () => {
    if (!running) {
      running = true
      document.getElementById('splash')?.classList.add('hidden')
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
    const { contentWidth, contentHeight, offsetX, offsetY } = getContentRect(stageWidth, stageHeight)
    const numRows = Math.floor(contentHeight / LINE_HEIGHT)

    const slotsByRow = sampleMatteFrame(video, numRows, contentWidth, offsetX)
    const lines = layoutFrame(slotsByRow, contentHeight, LINE_HEIGHT, offsetY)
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
