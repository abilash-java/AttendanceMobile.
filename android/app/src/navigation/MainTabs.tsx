import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import LottieView from 'lottie-react-native';
import homeAnimation from '../assets/lottie/Home.json';
import mailAnimation from '../assets/lottie/Mail.json';
import scheduleAnimation from '../assets/lottie/Scheduled Animation.json';
import profileAnimation from '../assets/lottie/User.json';
import HomeScreen from '../screens/HomeScreen';
import MailScreen from '../screens/MailScreen';
import AttendanceEntryScreen from '../screens/AttendanceEntryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { MainTabParamList, RootStackParamList } from '../types/navigation';
import { RouteProp } from '@react-navigation/native';

type Props = {
  route: RouteProp<RootStackParamList, 'MainTabs'>;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const TabIcon = ({
    source,
    label,
    focused,
  }: {
    source: any;
    label: string;
    focused: boolean;
  }) => (
    <View style={styles.tabItem}>
      <View style={styles.iconWrap}>
        <LottieView source={source} autoPlay loop style={styles.lottieIcon} />
      </View>
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
        {label}
      </Text>
    </View>
  );

const MainTabs: React.FC<Props> = ({ route }) => {
  const { userName, userEmail, accessToken, photo } = route.params;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        initialParams={{ userName, userEmail, accessToken, photo }}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon source={homeAnimation} label="Home" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Mail"
        component={MailScreen}
        initialParams={{ accessToken, userName, userEmail, photo }}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon source={mailAnimation} label="Mail" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="AttendanceEntry"
        component={AttendanceEntryScreen}
        initialParams={{ userName, userEmail, photo }}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              source={scheduleAnimation}
              label="Attendance"
              focused={focused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        initialParams={{ userName, userEmail, photo }}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon source={profileAnimation} label="Profile" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainTabs;

const styles = StyleSheet.create({
  tabBar: {
    height: 86,
    paddingTop: 8,
    paddingBottom: 10,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  tabItem: {
    width: 78,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  lottieIcon: {
    width: 28,
    height: 28,
  },
  tabLabel: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
  },
  tabLabelFocused: {
    color: '#3D82F6',
    fontWeight: '700',
  },
});