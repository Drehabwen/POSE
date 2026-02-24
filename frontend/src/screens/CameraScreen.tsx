import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SCREEN_NAMES } from '../constants/config';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { poseService } from '../services/poseService';
import type { AnalyzeRequest, NormalizedKeypoint } from '../types';
import PoseOverlay from '../components/PoseOverlay';

type CameraScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Camera'>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const FULL_BODY_KEYPOINTS: NormalizedKeypoint[] = [
  { name: 'nose', x: 0.5, y: 0.15, confidence: 0.9 },
  { name: 'left_eye', x: 0.47, y: 0.14, confidence: 0.9 },
  { name: 'right_eye', x: 0.53, y: 0.14, confidence: 0.9 },
  { name: 'left_ear', x: 0.44, y: 0.145, confidence: 0.9 },
  { name: 'right_ear', x: 0.56, y: 0.145, confidence: 0.9 },
  { name: 'left_shoulder', x: 0.4, y: 0.25, confidence: 0.9 },
  { name: 'right_shoulder', x: 0.6, y: 0.25, confidence: 0.9 },
  { name: 'left_elbow', x: 0.32, y: 0.35, confidence: 0.9 },
  { name: 'right_elbow', x: 0.68, y: 0.35, confidence: 0.9 },
  { name: 'left_wrist', x: 0.25, y: 0.45, confidence: 0.9 },
  { name: 'right_wrist', x: 0.75, y: 0.45, confidence: 0.9 },
  { name: 'left_hip', x: 0.42, y: 0.5, confidence: 0.9 },
  { name: 'right_hip', x: 0.58, y: 0.5, confidence: 0.9 },
  { name: 'left_knee', x: 0.4, y: 0.7, confidence: 0.9 },
  { name: 'right_knee', x: 0.6, y: 0.7, confidence: 0.9 },
  { name: 'left_ankle', x: 0.38, y: 0.9, confidence: 0.9 },
  { name: 'right_ankle', x: 0.62, y: 0.9, confidence: 0.9 },
];

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const cameraRef = useRef<any>(null);
  const navigation = useNavigation<CameraScreenNavigationProp>();

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const handleCapture = async () => {
    if (!cameraRef.current || isAnalyzing) return;

    try {
      setIsAnalyzing(true);

      const mockKeypoints: AnalyzeRequest = {
        keypoints: FULL_BODY_KEYPOINTS,
        image_width: 1080,
        image_height: 1920,
      };

      const result = await poseService.analyze(mockKeypoints);

      navigation.navigate(SCREEN_NAMES.RESULT, { result });
    } catch (error) {
      Alert.alert('错误', '分析失败，请重试');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>请求相机权限中...</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>需要相机权限才能进行体态评估</Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>授予权限</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
      >
        {showPreview && (
          <PoseOverlay
            keypoints={FULL_BODY_KEYPOINTS}
            width={SCREEN_WIDTH}
            height={SCREEN_HEIGHT}
          />
        )}

        <View style={styles.overlay}>
          <View style={styles.guideFrame}>
            <Text style={styles.guideText}>请站在画面中央</Text>
          </View>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => setShowPreview(!showPreview)}
          >
            <Text style={styles.toggleButtonText}>
              {showPreview ? '隐藏骨架' : '显示骨架'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.captureButton, isAnalyzing && styles.captureButtonDisabled]}
            onPress={handleCapture}
            disabled={isAnalyzing}
          >
            <Text style={styles.captureButtonText}>
              {isAnalyzing ? '分析中...' : '开始分析'}
            </Text>
          </TouchableOpacity>
        </View>
      </CameraView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  guideFrame: {
    width: 280,
    height: 400,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    borderRadius: 12,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 20,
  },
  guideText: {
    color: '#fff',
    fontSize: 14,
  },
  controls: {
    padding: 24,
    paddingBottom: 40,
    gap: 12,
  },
  captureButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  captureButtonDisabled: {
    backgroundColor: '#666',
  },
  captureButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  toggleButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
  },
  toggleButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  permissionText: {
    color: '#333',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  permissionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});
