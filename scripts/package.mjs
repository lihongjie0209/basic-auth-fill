import { createWriteStream } from 'node:fs'
import { mkdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { ZipArchive } from 'archiver'

const projectRoot = resolve(import.meta.dirname, '..')
const manifest = JSON.parse(
  await readFile(resolve(projectRoot, 'public/manifest.json'), 'utf8'),
)
const releaseDirectory = resolve(projectRoot, 'release')
const outputPath = resolve(
  releaseDirectory,
  `basic-auth-fill-v${manifest.version}.zip`,
)

await mkdir(releaseDirectory, { recursive: true })

await new Promise((resolveArchive, rejectArchive) => {
  const output = createWriteStream(outputPath)
  const archive = new ZipArchive({ zlib: { level: 9 } })

  output.on('close', resolveArchive)
  output.on('error', rejectArchive)
  archive.on('warning', rejectArchive)
  archive.on('error', rejectArchive)

  archive.pipe(output)
  archive.directory(resolve(projectRoot, 'dist'), false)
  void archive.finalize()
})

console.log(`Created ${outputPath}`)
