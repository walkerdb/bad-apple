// Bundled source code used as the flowing text content.
// Uses Vite's ?raw imports to load all project source files as strings.
import mainSrc from './main.ts?raw'
import matteSrc from './matte.ts?raw'
import textLayoutSrc from './text-layout.ts?raw'
import domSrc from './dom.ts?raw'
import syncSrc from './sync.ts?raw'
import sourceSrc from './source-text.ts?raw'

const toLine = (s: string) => s.split('\n').map(l => l.trim()).filter(Boolean).join(' ')

export const SOURCE_TEXT = [
  toLine(mainSrc),
  toLine(matteSrc),
  toLine(textLayoutSrc),
  toLine(domSrc),
  toLine(syncSrc),
  toLine(sourceSrc),
].join(' ')
