import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const DATA_FILE_PATH = config.dataFilePath;

// In-process mutex queue to serialize all write / read-modify-write operations
let operationQueue = Promise.resolve();

/**
 * Ensures the data directory and JSON file exist.
 */
export const ensureDataFile = async () => {
  const dir = path.dirname(DATA_FILE_PATH);
  await fs.mkdir(dir, { recursive: true });

  try {
    await fs.access(DATA_FILE_PATH);
  } catch {
    await atomicWriteJson([]);
  }
};

/**
 * Validates and atomically writes an array of movies to the JSON store.
 *
 * @param {Array<object>} movies
 */
const atomicWriteJson = async (movies) => {
  if (!Array.isArray(movies)) {
    throw new AppError('Invalid data format: movies store must be an array', 500);
  }

  let serialized;
  try {
    serialized = JSON.stringify(movies, null, 2);
    // Verify round-trip parseability before touching disk
    JSON.parse(serialized);
  } catch {
    throw new AppError('Failed to serialize valid JSON data', 500);
  }

  const dir = path.dirname(DATA_FILE_PATH);
  await fs.mkdir(dir, { recursive: true });

  const tempFile = path.join(
    dir,
    `${path.basename(DATA_FILE_PATH)}.tmp.${process.pid}.${Date.now()}.${Math.random()
      .toString(36)
      .slice(2, 8)}`
  );

  try {
    await fs.writeFile(tempFile, `${serialized}\n`, 'utf8');
    await fs.rename(tempFile, DATA_FILE_PATH);
  } catch (err) {
    await fs.unlink(tempFile).catch(() => {});
    throw err;
  }
};

/**
 * Reads and parses the movie array from disk.
 *
 * @returns {Promise<Array<object>>}
 */
export const readMovies = async () => {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE_PATH, 'utf8');

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AppError('Movie data file contains invalid JSON', 500);
  }

  if (!Array.isArray(parsed)) {
    throw new AppError('Movie data file must contain a JSON array', 500);
  }

  return parsed;
};

/**
 * Serializes a read-modify-write transaction against the JSON file.
 *
 * @template T
 * @param {(movies: Array<object>) => Promise<{ movies: Array<object>, result: T }> | { movies: Array<object>, result: T }} mutator
 * @returns {Promise<T>}
 */
export const mutateMovies = (mutator) => {
  const task = operationQueue.then(async () => {
    const currentMovies = await readMovies();
    const { movies: nextMovies, result } = await mutator(currentMovies);
    await atomicWriteJson(nextMovies);
    return result;
  });

  // Keep queue alive even if a single operation rejects
  operationQueue = task.catch(() => {});

  return task;
};
