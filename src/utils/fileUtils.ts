import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(__dirname, '../data');

export async function readDataFile<T>(filename: string): Promise<T> {
  const filePath = path.join(DATA_DIR, filename);
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // Если файл не существует, создаем пустой массив
    await writeDataFile(filename, []);
    return [] as T;
  }
}

export async function writeDataFile<T>(filename: string, data: T): Promise<void> {
  const filePath = path.join(DATA_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}