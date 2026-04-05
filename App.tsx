import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from './android/app/src/screens/SplashScreen';
import LoginScreen from './android/app/src/screens/LoginScreen';
import MailDetailScreen from './android/app/src/screens/MailDetailScreen';
import MainTabs from './android/app/src/navigation/MainTabs';
import { RootStackParamList } from './android/app/src/types/navigation';
import { getSession } from './android/app/src/utils/session';
import EditProfileScreen from './android/app/src/screens/EditProfileScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const App: React.FC = () => {
  const [booting, setBooting] = useState(true);
  const [initialRoute, setInitialRoute] =
    useState<keyof RootStackParamList>('Login');
  const [sessionParams, setSessionParams] =
    useState<RootStackParamList['MainTabs'] | null>(null);

  useEffect(() => {
    const init = async () => {
      const session = await getSession();

      if (session) {
        setInitialRoute('MainTabs');
        setSessionParams({
          userName: session.userName,
          userEmail: session.userEmail,
          accessToken: session.accessToken,
          photo: session.photo,
        });
      } else {
        setInitialRoute('Splash');
      }

      setBooting(false);
    };

    init();
  }, []);

  if (booting) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          initialParams={
            sessionParams || {
              userName: '',
              userEmail: '',
              accessToken: '',
              photo: '',
            }
          }
        />
        <Stack.Screen name="MailDetail" component={MailDetailScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;