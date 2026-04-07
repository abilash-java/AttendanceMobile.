import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Svg, { Path, Rect, Circle } from 'react-native-svg';

import HomeScreen from '../screens/HomeScreen';
import MailScreen from '../screens/MailScreen';
import AttendanceEntryScreen from '../screens/AttendanceEntryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import HistoryScreen from '../screens/HistoryScreen';

import { MainTabParamList, RootStackParamList } from '../types/navigation';
import { RouteProp } from '@react-navigation/native';

type Props = {
  route: RouteProp<RootStackParamList, 'MainTabs'>;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const HomeIcon = ({ focused }: { focused: boolean }) => {
  const color = '#FFFFFF';
  const opacity = focused ? 1 : 0.75;
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" opacity={opacity}>
      <Path
        d="M4 10.5L12 4L20 10.5V19A1.5 1.5 0 0 1 18.5 20.5H5.5A1.5 1.5 0 0 1 4 19V10.5Z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <Path
        d="M9.5 20.5V14.5H14.5V20.5"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const HistoryIcon = ({ focused }: { focused: boolean }) => {
  const color = '#FFFFFF';
  const opacity = focused ? 1 : 0.75;
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" opacity={opacity}>
      <Path
        d="M12 8V12L15 15"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M20 12A8 8 0 1 1 17.66 6.34"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Path
        d="M20 4V8H16"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const MailIcon = ({ focused }: { focused: boolean }) => {
  const color = '#FFFFFF';
  const opacity = focused ? 1 : 0.75;
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" opacity={opacity}>
      <Rect x="3" y="5" width="18" height="14" rx="2.5" stroke={color} strokeWidth="1.8" />
      <Path
        d="M4.5 7L12 12.5L19.5 7"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const AttendanceIcon = ({ focused }: { focused: boolean }) => {
  const color = '#FFFFFF';
  const opacity = focused ? 1 : 0.75;
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" opacity={opacity}>
      <Rect x="3" y="4" width="18" height="17" rx="3" stroke={color} strokeWidth="1.8" />
      <Path d="M8 2V6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <Path d="M16 2V6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <Path d="M3 9H21" stroke={color} strokeWidth="1.8" />
      <Path
        d="M8.5 14L10.5 16L15.5 11"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const ProfileIcon = ({ focused }: { focused: boolean }) => {
  const color = '#FFFFFF';
  const opacity = focused ? 1 : 0.75;
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" opacity={opacity}>
      <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth="1.8" />
      <Path
        d="M5 19C6.5 15.8 9 14.5 12 14.5C15 14.5 17.5 15.8 19 19"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
};

const TabIcon = ({
  label,
  focused,
  children,
}: {
  label: string;
  focused: boolean;
  children: React.ReactNode;
}) => (
  <View style={styles.tabItem}>
    <View style={[styles.iconFill, focused && styles.iconFillFocused]}>
      {children}
    </View>
    <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{label}</Text>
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
            <TabIcon label="Home" focused={focused}>
              <HomeIcon focused={focused} />
            </TabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        initialParams={{ userName, userEmail, accessToken, photo }}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="History" focused={focused}>
              <HistoryIcon focused={focused} />
            </TabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="Mail"
        component={MailScreen}
        initialParams={{ accessToken, userName, userEmail, photo }}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Mail" focused={focused}>
              <MailIcon focused={focused} />
            </TabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="AttendanceEntry"
        component={AttendanceEntryScreen}
        initialParams={{ userName, userEmail, photo }}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Attendance" focused={focused}>
              <AttendanceIcon focused={focused} />
            </TabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        initialParams={{ userName, userEmail, photo }}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Profile" focused={focused}>
              <ProfileIcon focused={focused} />
            </TabIcon>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainTabs;

const styles = StyleSheet.create({
  tabBar: {
    height: 92,
    paddingTop: 8,
    paddingBottom: 12,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: '#2E1663',
    borderTopWidth: 0,
    elevation: 0,
  },
  tabItem: {
    width: 72,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconFill: {
    width: 52,
    height: 38,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    marginBottom: 4,
  },
  iconFillFocused: {
    backgroundColor: '#8B5CF6',
  },
  tabLabel: {
    fontSize: 11,
    color: '#E9D5FF',
    fontWeight: '600',
  },
  tabLabelFocused: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});