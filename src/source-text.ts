// Bundled source code used as the flowing text content.
// Uses Vite's ?raw imports to load all project source files as strings.
import mainSrc from './main.ts?raw'
import matteSrc from './matte.ts?raw'
import textLayoutSrc from './text-layout.ts?raw'
import domSrc from './dom.ts?raw'
import syncSrc from './sync.ts?raw'
import sourceSrc from './source-text.ts?raw'

export const SOURCE_TEXT = [
  '// main.ts\n' + mainSrc,
  '// matte.ts\n' + matteSrc,
  '// text-layout.ts\n' + textLayoutSrc,
  '// dom.ts\n' + domSrc,
  '// sync.ts\n' + syncSrc,
  '// source-text.ts\n' + sourceSrc,
].join('\n\n')
