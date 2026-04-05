import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from './android/app/src/screens/SplashScreen';
import LoginScreen from './android/app/src/screens/LoginScreen';
import HomeScreen from './android/app/src/screens/HomeScreen';
import { RootStackParamList } from './android/app/src/types/navigation';
import AttendanceEntryScreen from './android/app/src/screens/AttendanceEntryScreen';
import MailScreen from './android/app/src/screens/MailScreen';
import MailDetailScreen from './android/app/src/screens/MailDetailScreen';
const Stack = createNativeStackNavigator<RootStackParamList>();

const App: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="AttendanceEntry" component={AttendanceEntryScreen} />
        <Stack.Screen name="Mail" component={MailScreen} />
        <Stack.Screen name="MailDetail" component={MailDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;