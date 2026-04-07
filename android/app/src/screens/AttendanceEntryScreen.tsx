import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { MainTabParamList, RootStackParamList } from '../types/navigation';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'AttendanceEntry'>,
  NativeStackScreenProps<RootStackParamList>
>;

const COLORS = {
  bg: '#24114E',
  card: '#3B1E73',
  cardSoft: '#4A2A91',
  primary: '#8B5CF6',
  text: '#FFFFFF',
  textSoft: '#DDD6FE',
  textMuted: '#C4B5FD',
};

const ManualAttendanceIcon = () => (
  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="4" width="18" height="17" rx="3" stroke="#FFFFFF" strokeWidth="1.8" />
    <Path d="M8 2V6" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <Path d="M16 2V6" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <Path d="M3 9H21" stroke="#FFFFFF" strokeWidth="1.8" />
    <Circle cx="9" cy="14" r="1" fill="#FFFFFF" />
    <Circle cx="13" cy="14" r="1" fill="#FFFFFF" />
    <Circle cx="17" cy="14" r="1" fill="#FFFFFF" />
  </Svg>
);

const LeaveRequestIcon = () => (
  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
    <Path
      d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"
      stroke="#FFFFFF"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <Path d="M14 3V8H19" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
    <Path d="M9 13H15" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <Path d="M9 17H13" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
  </Svg>
);

const AttendanceEntryScreen: React.FC<Props> = ({ route, navigation }) => {
  const { userName, userEmail } = route.params || {};

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Attendance</Text>
        <Text style={styles.subTitle}>
          Manage your attendance and leave in one place
        </Text>

        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            navigation.navigate('ManualAttendanceScreen', {
              userName,
              userEmail,
            })
          }
        >
          <View style={styles.iconWrap}>
            <ManualAttendanceIcon />
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Manual Attendance</Text>
            <Text style={styles.cardSubTitle}>
              Add or update attendance for a selected date
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            navigation.navigate('LeaveRequestScreen', {
              userName,
              userEmail,
            })
          }
        >
          <View style={styles.iconWrap}>
            <LeaveRequestIcon />
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Leave Request</Text>
            <Text style={styles.cardSubTitle}>
              Submit a leave request and track its status
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AttendanceEntryScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    padding: 18,
    paddingBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },
  subTitle: {
    fontSize: 14,
    color: COLORS.textSoft,
    marginTop: 6,
    marginBottom: 20,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: COLORS.cardSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  cardSubTitle: {
    fontSize: 13,
    color: COLORS.textSoft,
    marginTop: 4,
    lineHeight: 18,
  },
  arrow: {
    fontSize: 30,
    color: COLORS.textMuted,
    marginLeft: 10,
  },
});