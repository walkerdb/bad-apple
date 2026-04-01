export function createSyncedMedia(
  audioSrc: string,
  matteSrc: string,
): { audio: HTMLAudioElement; video: HTMLVideoElement } {
  const audio = new Audio(audioSrc)
  audio.preload = 'auto'

  const video = document.createElement('video')
  video.src = matteSrc
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.style.display = 'none'
  document.body.appendChild(video)

  video.addEventListener('error', () => {
    console.error('Video error:', video.error?.message, video.error?.code)
  })
  audio.addEventListener('error', () => {
    console.error('Audio error:', audio.error?.message, audio.error?.code)
  })

  return { audio, video }
}

export function syncVideoToAudio(
  audio: HTMLAudioElement,
  video: HTMLVideoElement,
): void {
  const drift = Math.abs(video.currentTime - audio.currentTime)
  if (drift > 0.1) {
    video.currentTime = audio.currentTime
  }
}

export async function startPlayback(
  audio: HTMLAudioElement,
  video: HTMLVideoElement,
): Promise<void> {
  // Wait for both media to be ready enough to play
  async function waitReady(el: HTMLMediaElement, name: string) {
    if (el.readyState >= 3) return
    console.log(`waiting for ${name} readyState (currently ${el.readyState})...`)
    await new Promise<void>(resolve => {
      el.addEventListener('canplay', () => resolve(), { once: true })
      // Fallback timeout in case event already fired
      setTimeout(resolve, 2000)
    })
    console.log(`${name} ready (readyState=${el.readyState})`)
  }

  await Promise.all([waitReady(audio, 'audio'), waitReady(video, 'video')])

  try {
    await video.play()
    console.log('video playing')
  } catch (e) {
    console.error('video.play() failed:', e)
  }

  try {
    await audio.play()
    console.log('audio playing')
  } catch (e) {
    console.error('audio.play() failed:', e)
  }
}

export function pausePlayback(
  audio: HTMLAudioElement,
  video: HTMLVideoElement,
): void {
  audio.pause()
  video.pause()
}
