import React from 'react';
import { View, Text, StatusBar, SafeAreaView } from 'react-native';
import ChatScreen from './src/screens/ChatScreen';

const App = () => {
  return (
    <>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ChatScreen />
    </>
  );
};

export default App;
