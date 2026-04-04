import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '/Users/abilashparuchuri_Radcomsoftwareservices/Downloads/attendance-app/mobile/AttendanceMobile/android/app/src/screens/LoginScreen.tsx';
import HomeScreen from '/Users/abilashparuchuri_Radcomsoftwareservices/Downloads/attendance-app/mobile/AttendanceMobile/android/app/src/screens/HomeScreen.tsx';
import { RootStackParamList } from '/Users/abilashparuchuri_Radcomsoftwareservices/Downloads/attendance-app/mobile/AttendanceMobile/android/app/src/types/navigation.ts';

const Stack = createNativeStackNavigator<RootStackParamList>();

const App: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;