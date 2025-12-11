import { useCallback, useEffect, useState } from "react";
import { Camera } from "expo-camera";
import * as MediaLibrary from "expo-media-library";

export const useCameraPermissions = () => {
  const [cameraPermission, requestCameraPermission] = Camera.useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (cameraPermission?.granted && mediaPermission?.granted) {
      setReady(true);
    }
  }, [cameraPermission, mediaPermission]);

  const requestAll = useCallback(async () => {
    const cam = cameraPermission?.granted ? cameraPermission : await requestCameraPermission();
    const media = mediaPermission?.granted ? mediaPermission : await requestMediaPermission();
    setReady(Boolean(cam?.granted && media?.granted));
  }, [cameraPermission, mediaPermission, requestCameraPermission, requestMediaPermission]);

  return {
    cameraPermission,
    mediaPermission,
    ready,
    requestAll
  };
};
