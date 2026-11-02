// Дамп БД в db/autoservice_dump.sql. Байты stdout пишем напрямую в файл:
// перенаправление `>` в PowerShell ломает кодировку.
import { spawn } from 'node:child_process';
import { createWriteStream, readFileSync, renameSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = resolve(rootDir, 'db', 'autoservice_dump.sql');
// Пишем во временный файл, чтобы сбой pg_dump не затёр готовый дамп
const tempPath = `${outputPath}.tmp`;

function readEnv(name) {
  const envFile = readFileSync(resolve(rootDir, '.env'), 'utf8');
  const line = envFile.split(/\r?\n/).find((item) => item.startsWith(`${name}=`));
  if (!line) {
    throw new Error(`В файле .env нет переменной ${name}`);
  }
  return line.slice(name.length + 1).trim();
}

const args = [
  'compose',
  'exec',
  '-T',
  'postgres',
  'pg_dump',
  '--username',
  readEnv('DB_USER'),
  '--dbname',
  readEnv('DB_NAME'),
  '--encoding',
  'UTF8',
  '--no-owner',
  '--no-privileges',
];

const dump = spawn('docker', args, {
  cwd: rootDir,
  stdio: ['ignore', 'pipe', 'inherit'],
});
const output = createWriteStream(tempPath);
dump.stdout.pipe(output);

let dumpFailed = false;

dump.on('error', (error) => {
  console.error('Не удалось запустить docker:', error.message);
  dumpFailed = true;
  output.end();
});

dump.on('close', (code) => {
  if (code !== 0) {
    console.error(`pg_dump завершился с кодом ${code}`);
    dumpFailed = true;
  }
});

// finish срабатывает, когда все байты записаны и файл можно переименовать
output.on('finish', () => {
  // close у процесса может прийти позже конца stdout, поэтому ждём его
  const complete = () => {
    if (dumpFailed) {
      rmSync(tempPath, { force: true });
      console.error('Дамп не создан, прежний файл не изменён');
      process.exitCode = 1;
      return;
    }
    renameSync(tempPath, outputPath);
    console.log(`Дамп сохранён: ${outputPath}`);
  };
  if (dump.exitCode === null && dump.signalCode === null && !dumpFailed) {
    dump.once('close', complete);
  } else {
    complete();
  }
});
