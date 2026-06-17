import {
  DocumentDirectoryPath,
  downloadFile,
  exists,
  mkdir,
} from '@dr.pogodin/react-native-fs';
import { ScProject, OfflineScProject } from '../screens/ScAsset/data';

const SC_DIR = DocumentDirectoryPath + '/sc_projects/images/';

const ensureDir = async (path: string) => {
  if (!(await exists(path))) {
    await mkdir(path);
  }
};

const downloadOne = async (url: string, destPath: string): Promise<string> => {
  if (await exists(destPath)) {
    return 'file://' + destPath;
  }
  await downloadFile({ fromUrl: url, toFile: destPath }).promise;
  return 'file://' + destPath;
};

export const syncScProjects = async (
  projects: ScProject[],
  onProgress: (done: number, total: number) => void,
): Promise<OfflineScProject[]> => {
  await ensureDir(SC_DIR);

  const total = projects.reduce((sum, p) => sum + 1 + p.gallery.length, 0);
  let done = 0;

  const results: OfflineScProject[] = [];

  for (const project of projects) {
    const projectDir = SC_DIR + project.id + '/';
    await ensureDir(projectDir);

    let localCoverImage: string | null = null;
    try {
      localCoverImage = await downloadOne(project.imageUrl, projectDir + 'cover.jpg');
    } catch {
      // fallback to URL
    }
    done++;
    onProgress(done, total);

    const localGallery: string[] = [];
    for (let i = 0; i < project.gallery.length; i++) {
      try {
        const local = await downloadOne(project.gallery[i], projectDir + `gallery_${i}.jpg`);
        localGallery.push(local);
      } catch {
        // skip failed gallery image
      }
      done++;
      onProgress(done, total);
    }

    results.push({ ...project, localCoverImage, localGallery });
  }

  return results;
};
