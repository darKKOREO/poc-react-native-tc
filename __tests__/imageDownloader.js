jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/tmp/mytv',
  downloadFile: jest.fn(),
  exists: jest.fn(),
  mkdir: jest.fn(),
  stat: jest.fn(),
  unlink: jest.fn(),
}));

const RNFS = require('@dr.pogodin/react-native-fs');
const { downloadAllImages } = require('../src/services/imageDownloader');

const makeShow = id => ({
  id,
  name: `Show ${id}`,
  summary: '',
  image: { medium: `https://example.com/${id}.jpg`, original: `https://example.com/${id}.jpg` },
  genres: [],
  rating: { average: null },
});

beforeEach(() => {
  jest.clearAllMocks();
  RNFS.exists.mockResolvedValue(false);
  RNFS.mkdir.mockResolvedValue(undefined);
  RNFS.unlink.mockResolvedValue(undefined);
});

it('returns cached shows with null local images when every image download fails', async () => {
  RNFS.downloadFile.mockReturnValue({
    promise: Promise.reject(new Error('network unavailable')),
  });

  const progress = jest.fn();
  const result = await downloadAllImages([makeShow(1), makeShow(2)], progress);

  expect(result).toEqual([
    expect.objectContaining({ id: 1, localImageUri: null }),
    expect.objectContaining({ id: 2, localImageUri: null }),
  ]);
  expect(progress).toHaveBeenLastCalledWith(2, 2);
});

it('treats a missing bytesWritten value as a failed image download', async () => {
  RNFS.exists
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(true);
  RNFS.downloadFile.mockReturnValue({
    promise: Promise.resolve({ statusCode: 200 }),
  });

  const result = await downloadAllImages([makeShow(1)], jest.fn());

  expect(result[0].localImageUri).toBeNull();
  expect(RNFS.unlink).toHaveBeenCalledWith('/tmp/mytv/show_images/1.jpg');
});
