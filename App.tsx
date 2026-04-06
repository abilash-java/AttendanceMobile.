import React, { useEffect, useRef, useState, createRef } from 'react';
import {
  NavigationContainer,
  NavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from './android/app/src/screens/SplashScreen';
import LoginScreen from './android/app/src/screens/LoginScreen';
import MailDetailScreen from './android/app/src/screens/MailDetailScreen';
import MainTabs from './android/app/src/navigation/MainTabs';
import { RootStackParamList } from './android/app/src/types/navigation';
import EditProfileScreen from './android/app/src/screens/EditProfileScreen';
import LeaveRequestScreen from './android/app/src/screens/LeaveRequestScreen';
import ManualAttendanceScreen from './android/app/src/screens/ManualAttendanceScreen';
import {
  clearSession,
  getRemainingSessionTime,
  getSession,
} from './android/app/src/utils/session';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const navigationRef =
  createRef<NavigationContainerRef<RootStackParamList>>();

const App: React.FC = () => {
  const [booting, setBooting] = useState(true);
  const [initialRoute, setInitialRoute] =
    useState<keyof RootStackParamList>('Splash');
  const [sessionParams, setSessionParams] =
    useState<RootStackParamList['MainTabs'] | null>(null);

  const sessionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearExistingTimer = (): void => {
    if (sessionTimerRef.current) {
      clearTimeout(sessionTimerRef.current);
      sessionTimerRef.current = null;
    }
  };

  const expireSession = async (): Promise<void> => {
    clearExistingTimer();
    await clearSession();

    if (navigationRef.current?.isReady()) {
      navigationRef.current.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };

  const startSessionTimer = async (): Promise<void> => {
    clearExistingTimer();

    const remaining = await getRemainingSessionTime();

    if (remaining <= 0) {
      await expireSession();
      return;
    }

    sessionTimerRef.current = setTimeout(() => {
      expireSession();
    }, remaining);
  };

  useEffect(() => {
    const init = async () => {
      const session = await getSession();

      if (session) {
        const params: RootStackParamList['MainTabs'] = {
          userName: session.userName,
          userEmail: session.userEmail,
          accessToken: session.accessToken,
          photo: session.photo,
        };

        setSessionParams(params);
        setInitialRoute('MainTabs');
      } else {
        setInitialRoute('Splash');
      }

      setBooting(false);
    };

    init();

    return () => {
      clearExistingTimer();
    };
  }, []);

  useEffect(() => {
    if (!booting && sessionParams) {
      startSessionTimer();
    }
  }, [booting, sessionParams]);

  if (booting) {
    return null;
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
  initialRouteName={initialRoute}
  screenOptions={{ headerShown: false }}
>
  <Stack.Screen name="Splash" component={SplashScreen} />
  <Stack.Screen name="Login">
    {props => (
      <LoginScreen
        {...props}
        onLoginSuccess={async params => {
          setSessionParams(params);
          await startSessionTimer();
        }}
      />
    )}
  </Stack.Screen>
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
  <Stack.Screen name="LeaveRequestScreen" component={LeaveRequestScreen} />
  <Stack.Screen name="ManualAttendanceScreen" component={ManualAttendanceScreen} />
</Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;