import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '/Users/abilashparuchuri_Radcomsoftwareservices/Downloads/attendance-app/mobile/AttendanceMobile/android/app/src/screens/SplashScreen.tsx';
import LoginScreen from '/Users/abilashparuchuri_Radcomsoftwareservices/Downloads/attendance-app/mobile/AttendanceMobile/android/app/src/screens/LoginScreen.tsx';
import HomeScreen from '/Users/abilashparuchuri_Radcomsoftwareservices/Downloads/attendance-app/mobile/AttendanceMobile/android/app/src/screens/HomeScreen.tsx';
import { RootStackParamList } from '/Users/abilashparuchuri_Radcomsoftwareservices/Downloads/attendance-app/mobile/AttendanceMobile/android/app/src/types/navigation.ts';
import AttendanceEntryScreen from '/Users/abilashparuchuri_Radcomsoftwareservices/Downloads/attendance-app/mobile/AttendanceMobile/android/app/src/screens/AttendanceEntryScreen.tsx';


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
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;