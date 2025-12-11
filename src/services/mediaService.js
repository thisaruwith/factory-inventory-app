import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";

const DIRECTORY = `${FileSystem.documentDirectory}inventory-photos`;

const ensureDirAsync = async () => {
  const dirInfo = await FileSystem.getInfoAsync(DIRECTORY);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(DIRECTORY, { intermediates: true });
  }
};

export const MediaService = {
  async savePhoto(photoUri) {
    await ensureDirAsync();
    const filename = photoUri.split("/").pop();
    const newPath = `${DIRECTORY}/${Date.now()}-${filename}`;
    await FileSystem.copyAsync({ from: photoUri, to: newPath });
    await MediaLibrary.saveToLibraryAsync(newPath).catch(() => null);
    return newPath;
  }
};
