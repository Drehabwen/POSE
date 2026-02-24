import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import type { NormalizedKeypoint } from '../types';

interface PoseOverlayProps {
  keypoints: NormalizedKeypoint[];
  width: number;
  height: number;
}

const POSE_CONNECTIONS = [
  ['nose', 'left_eye'],
  ['nose', 'right_eye'],
  ['left_eye', 'left_ear'],
  ['right_eye', 'right_ear'],
  ['left_shoulder', 'right_shoulder'],
  ['left_shoulder', 'left_elbow'],
  ['right_shoulder', 'right_elbow'],
  ['left_elbow', 'left_wrist'],
  ['right_elbow', 'right_wrist'],
  ['left_shoulder', 'left_hip'],
  ['right_shoulder', 'right_hip'],
  ['left_hip', 'right_hip'],
  ['left_hip', 'left_knee'],
  ['right_hip', 'right_knee'],
  ['left_knee', 'left_ankle'],
  ['right_knee', 'right_ankle'],
];

export default function PoseOverlay({ keypoints, width, height }: PoseOverlayProps) {
  const keypointMap = new Map(
    keypoints.map(kp => [kp.name, { x: kp.x * width, y: kp.y * height, confidence: kp.confidence }])
  );

  return (
    <View style={[StyleSheet.absoluteFill, { width, height }]}>
      <Svg width={width} height={height}>
        {POSE_CONNECTIONS.map(([from, to], index) => {
          const fromKp = keypointMap.get(from);
          const toKp = keypointMap.get(to);
          if (!fromKp || !toKp || fromKp.confidence < 0.5 || toKp.confidence < 0.5) {
            return null;
          }
          return (
            <Line
              key={`line-${index}`}
              x1={fromKp.x}
              y1={fromKp.y}
              x2={toKp.x}
              y2={toKp.y}
              stroke="#00FF00"
              strokeWidth={3}
              strokeLinecap="round"
            />
          );
        })}

        {keypoints.map((kp, index) => {
          if (kp.confidence < 0.5) return null;
          const x = kp.x * width;
          const y = kp.y * height;
          return (
            <Circle
              key={`point-${index}`}
              cx={x}
              cy={y}
              r={6}
              fill="#00FF00"
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          );
        })}
      </Svg>
    </View>
  );
}
