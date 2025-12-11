import React, { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Camera, CameraType } from "expo-camera";
import { ActivityIndicator, Text } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { CameraToolbar } from "../components/CameraToolbar";
import { CapturedPreview } from "../components/CapturedPreview";
import { useCameraPermissions } from "../hooks/useCameraPermissions";
import { MediaService } from "../services/mediaService";

const CameraCaptureScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const cameraRef = useRef(null);
  const [cameraType, setCameraType] = useState(CameraType.back);
  const [isReady, setIsReady] = useState(false);
  const [captured, setCaptured] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const { ready, requestAll } = useCameraPermissions();

  useFocusEffect(
    React.useCallback(() => {
      requestAll();
    }, [requestAll])
  );

  const handleCapture = async () => {
    if (!cameraRef.current || !ready) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        skipProcessing: true
      });
      setCaptured(photo);
    } catch (error) {
      console.warn("Camera capture failed", error);
    }
  };

  const handleSave = async () => {
    if (!captured) return;
    try {
      setIsSaving(true);
      const storedUri = await MediaService.savePhoto(captured.uri);
      navigation.navigate("Root", {
        screen: "Items",
        params: { capturedPhotoUri: storedUri }
      });
    } catch (error) {
      console.warn("Saving photo failed", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!ready) {
    return (
      <View style={styles.permissionWrapper}>
        <Text variant="titleMedium" style={styles.permissionText}>
          Grant camera & media permissions to continue
        </Text>
        <ActivityIndicator />
      </View>
    );
  }

  if (captured) {
    return (
      <CapturedPreview
        uri={captured.uri}
        onRetake={() => setCaptured(null)}
        onSave={handleSave}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={styles.camera}
        type={cameraType}
        onCameraReady={() => setIsReady(true)}
        ratio="16:9"
      />
      {!isReady && <ActivityIndicator style={styles.loading} color="#fff" />}
      <View style={[styles.toolbarWrapper, { paddingBottom: insets.bottom + 8 }] }>
        <CameraToolbar
          onClose={() => navigation.goBack()}
          onCapture={handleCapture}
          onFlip={() => setCameraType((prev) => (prev === CameraType.back ? CameraType.front : CameraType.back))}
          disabled={!isReady || isSaving}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000"
  },
  camera: {
    flex: 1
  },
  toolbarWrapper: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.25)"
  },
  loading: {
    position: "absolute",
    top: "48%",
    alignSelf: "center"
  },
  permissionWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24
  },
  permissionText: {
    textAlign: "center",
    marginBottom: 16
  }
});

export default CameraCaptureScreen;
