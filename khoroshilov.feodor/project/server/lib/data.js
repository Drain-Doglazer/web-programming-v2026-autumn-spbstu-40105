import {readFile, rename, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const dataDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../data',
);

export class DataError extends Error {
  constructor(message) {
    super(message);
    this.status = 500;
  }
}

export async function readJson(fileName) {
  let raw;
  try {
    raw = await readFile(path.join(dataDir, fileName), 'utf8');
  } catch {
    throw new DataError(`Не удалось прочитать файл данных ${fileName}`);
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new DataError(`Файл данных ${fileName} повреждён`);
  }
}

export async function writeJsonAtomic(fileName, data) {
  const filePath = path.join(dataDir, fileName);
  const tmpPath = `${filePath}.tmp`;
  try {
    await writeFile(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await rename(tmpPath, filePath);
  } catch {
    throw new DataError(`Не удалось сохранить файл данных ${fileName}`);
  }
}

// Цепочка промисов, сериализующая операции «прочитать → изменить → записать»,
// чтобы параллельные запросы не затирали данные друг друга.
let writeQueue = Promise.resolve();

export function withWriteLock(task) {
  const result = writeQueue.then(task);
  writeQueue = result.catch(() => {});
  return result;
}
