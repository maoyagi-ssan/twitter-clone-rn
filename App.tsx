import { enableScreens } from 'react-native-screens';
// react-native-screensのネイティブ実装を無効化（バージョン競合の回避）
enableScreens(false);

import React from 'react';
import RootNavigator from './src/navigation/RootNavigator';

const App: React.FC = () => {
  return <RootNavigator />;
};

export default App;