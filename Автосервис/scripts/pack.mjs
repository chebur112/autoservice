import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputPath = resolve(rootDir, 'autoservice.zip')

function git(args, cwd = rootDir) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' })
  if (result.error || result.status !== 0) {
    throw new Error(result.stderr || result.error?.message || 'Ошибка git')
  }
  return result.stdout
}

const changes = git(['status', '--porcelain', '--', '.']).trim()
if (changes) {
  console.warn('Внимание: есть незакоммиченные изменения, в архив попадёт только последний коммит:')
  console.warn(changes)
}

const repositoryRoot = git(['rev-parse', '--show-toplevel']).trim()
const projectPath = git(['rev-parse', '--show-prefix']).trim().replace(/\/$/, '')
const committedProject = projectPath && git(['ls-tree', '-d', '--name-only', 'HEAD', '--', projectPath], repositoryRoot).trim()
const archiveTree = committedProject ? `HEAD:${projectPath}` : 'HEAD'
git(['archive', '--format=zip', '--prefix=autoservice/', `--output=${outputPath}`, archiveTree], repositoryRoot)
console.log(`Архив создан: ${outputPath}`)
