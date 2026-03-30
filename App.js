import { useEffect } from 'react';
import { I18nManager, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import HomeScreen from './screens/HomeScreen';

export default function App() {
  useEffect(() => {
    if (!I18nManager.isRTL) {
      I18nManager.allowRTL(true);
      if (Platform.OS !== 'web') {
        I18nManager.forceRTL(true);
      }
    }
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <HomeScreen />
    </>
  );
}
