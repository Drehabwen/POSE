import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import CameraScreen from '../screens/CameraScreen';
import ResultScreen from '../screens/ResultScreen';
import HistoryScreen from '../screens/HistoryScreen';
import { SCREEN_NAMES } from '../constants/config';

export type RootStackParamList = {
  [SCREEN_NAMES.HOME]: undefined;
  [SCREEN_NAMES.CAMERA]: undefined;
  [SCREEN_NAMES.RESULT]: {
    result: any;
  };
  [SCREEN_NAMES.HISTORY]: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName={SCREEN_NAMES.HOME}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name={SCREEN_NAMES.HOME} component={HomeScreen} />
      <Stack.Screen name={SCREEN_NAMES.CAMERA} component={CameraScreen} />
      <Stack.Screen name={SCREEN_NAMES.RESULT} component={ResultScreen} />
      <Stack.Screen name={SCREEN_NAMES.HISTORY} component={HistoryScreen} />
    </Stack.Navigator>
  );
}
