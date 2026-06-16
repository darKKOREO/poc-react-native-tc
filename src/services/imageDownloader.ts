import {
  DocumentDirectoryPath,
  downloadFile,
  exists,
  mkdir,
  stat,
  unlink,
} from '@dr.pogodin/react-native-fs';
import { Show } from './api';

export type CachedShow = Show & { localImageUri: string | null };

const IMAGE_DIR = DocumentDirectoryPath + '/show_images/';

const ensureDir = async () => {
  const dirExists = await exists(IMAGE_DIR);
  if (!dirExists) {
    await mkdir(IMAGE_DIR);
  }
};

const removeIfPresent = async (path: string) => {
  if (await exists(path)) {
    await unlink(path);
  }
};

const downloadOne = async (showId: number, url: string): Promise<string> => {
  const path = IMAGE_DIR + showId + '.jpg';
  if (await exists(path)) {
    const file = await stat(path);
    if (Number(file.size) > 0) {
      return 'file://' + path;
    }
    await unlink(path);
  }

  try {
    const result = await downloadFile({ fromUrl: url, toFile: path }).promise;
    if (
      result.statusCode < 200 ||
      result.statusCode >= 300 ||
      result.bytesWritten <= 0
    ) {
      throw new Error(
        `Image download failed with status ${result.statusCode} (${result.bytesWritten} bytes)`,
      );
    }
  } catch (error) {
    await removeIfPresent(path);
    throw error;
  }

  return 'file://' + path;
};

export const downloadAllImages = async (
  shows: Show[],
  onProgress: (done: number, total: number) => void,
): Promise<CachedShow[]> => {
  await ensureDir();
  const total = shows.length;
  let done = 0;
  let attempted = 0;
  let succeeded = 0;
  const results: CachedShow[] = [];

  for (let i = 0; i < shows.length; i += 8) {
    const batch = shows.slice(i, i + 8);
    const batchResults = await Promise.all(
      batch.map(async show => {
        let localImageUri: string | null = null;
        if (show.image?.medium) {
          attempted++;
          try {
            localImageUri = await downloadOne(show.id, show.image.medium);
            succeeded++;
          } catch {
            // leave null — show renders placeholder
          }
        }
        done++;
        onProgress(done, total);
        return { ...show, localImageUri };
      }),
    );
    results.push(...batchResults);
  }

  if (attempted > 0 && succeeded === 0) {
    throw new Error(
      'All image downloads failed. Check the device date, time, and internet connection.',
    );
  }

  return results;
};
