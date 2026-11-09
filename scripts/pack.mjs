import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputPath = resolve(rootDir, 'autoservice.zip')

function git(args) {
  const result = spawnSync('git', args, { cwd: rootDir, encoding: 'utf8' })
  if (result.error || result.status !== 0) {
    throw new Error(result.stderr || result.error?.message || 'Ошибка git')
  }
  return result.stdout
}

const changes = git(['status', '--porcelain']).trim()
if (changes) {
  console.warn('Внимание: есть незакоммиченные изменения, в архив попадёт только последний коммит:')
  console.warn(changes)
}

git(['archive', '--format=zip', '--prefix=autoservice/', `--output=${outputPath}`, 'HEAD'])
console.log(`Архив создан: ${outputPath}`)
