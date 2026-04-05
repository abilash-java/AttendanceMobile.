import React, { useRef, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Animated,
  PanResponder,
} from 'react-native';
import LottieView from 'lottie-react-native';
import homeAnimation from '../assets/lottie/Home.json';
import profileAnimation from '../assets/lottie/User.json';
import mailAnimation from '../assets/lottie/Mail.json';
import scheduleAnimation from '../assets/lottie/Scheduled Animation.json';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainTabParamList } from '../types/navigation';

type Props = NativeStackScreenProps<MainTabParamList, 'Home'>;

const HomeScreen: React.FC<Props> = ({ route, navigation }) => {
  const { userName, userEmail, photo } = route.params;
  const [selectedDate, setSelectedDate] = useState<number>(3);

  const dateList = [
    { day: '01', week: 'Mon' },
    { day: '02', week: 'Tue' },
    { day: '03', week: 'Wed' },
    { day: '04', week: 'Thu' },
    { day: '05', week: 'Fri' },
  ];

  const firstLetter = userName ? userName.charAt(0).toUpperCase() : 'U';

  const swipeX = useRef(new Animated.Value(0)).current;
  const maxSwipe = 220;

  const completeCheckIn = () => {
    navigation.navigate('AttendanceEntry', {
      userName,
      userEmail,
      photo,
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx > 0 && gestureState.dx <= maxSwipe) {
          swipeX.setValue(gestureState.dx);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > maxSwipe - 40) {
          Animated.timing(swipeX, {
            toValue: maxSwipe,
            duration: 150,
            useNativeDriver: false,
          }).start(() => {
            swipeX.setValue(0);
            completeCheckIn();
          });
        } else {
          Animated.spring(swipeX, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
        <View style={styles.header}>
          <View style={styles.profileSection}>
            {photo ? (
              <Image source={{ uri: photo }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{firstLetter}</Text>
              </View>
            )}

            <View>
              <Text style={styles.userName}>{userName}</Text>
              <Text style={styles.userRole}>
                {userEmail ? userEmail : 'Employee'}
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.notificationBtn}>
            <Text style={styles.notificationText}>🔔</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dateTabsContainer}
        >
          {dateList.map((item, index) => {
            const active = selectedDate === index;
            return (
              <TouchableOpacity
                key={index}
                style={[styles.dateCard, active && styles.activeDateCard]}
                onPress={() => setSelectedDate(index)}
              >
                <Text style={[styles.dateDay, active && styles.activeDateText]}>
                  {item.day}
                </Text>
                <Text style={[styles.dateWeek, active && styles.activeDateText]}>
                  {item.week}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={styles.sectionTitle}>Today Attendance</Text>

        <View style={styles.row}>
          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>↗</Text>
            </View>
            <Text style={styles.cardTitle}>Check In</Text>
            <Text style={styles.cardMainValue}>10:20 AM</Text>
            <Text style={styles.cardSubValue}>Late by 20 mins</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>↙</Text>
            </View>
            <Text style={styles.cardTitle}>Check Out</Text>
            <Text style={styles.cardMainValue}>5:30 PM</Text>
            <Text style={styles.cardSubValue}>On time</Text>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>📅</Text>
            </View>
            <Text style={styles.cardTitle}>Total Working Days</Text>
            <Text style={styles.bigNumber}>28</Text>
            <Text style={styles.cardSubValue}>Days</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>🗓</Text>
            </View>
            <Text style={styles.cardTitle}>Actual Present Days</Text>
            <Text style={styles.bigNumber}>22</Text>
            <Text style={styles.cardSubValue}>Days</Text>
          </View>
        </View>

        <View style={styles.activityHeader}>
          <Text style={styles.sectionTitle}>Your Activity</Text>
          <TouchableOpacity>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.activityCard}>
          <View style={styles.activityLeft}>
            <View style={styles.iconBoxSmall}>
              <Text style={styles.iconText}>↗</Text>
            </View>
            <View>
              <Text style={styles.activityTitle}>Check In</Text>
              <Text style={styles.activityDate}>26/06/2025</Text>
            </View>
          </View>

          <View style={styles.activityRight}>
            <Text style={styles.activityTime}>8:20 AM</Text>
            <Text style={styles.activityStatusLate}>Late 20 mins</Text>
          </View>
        </View>

        <View style={styles.activityCard}>
          <View style={styles.activityLeft}>
            <View style={styles.iconBoxSmall}>
              <Text style={styles.iconText}>↙</Text>
            </View>
            <View>
              <Text style={styles.activityTitle}>Check Out</Text>
              <Text style={styles.activityDate}>26/06/2025</Text>
            </View>
          </View>

          <View style={styles.activityRight}>
            <Text style={styles.activityTime}>5:20 PM</Text>
            <Text style={styles.activityStatusOnTime}>On time</Text>
          </View>
        </View>

        <View style={styles.checkInButton}>
          <Text style={styles.checkInButtonText}>Swipe to Check In</Text>

          <Animated.View
            style={[
              styles.swipeThumb,
              {
                transform: [{ translateX: swipeX }],
              },
            ]}
            {...panResponder.panHandlers}
          >
            <Text style={styles.checkIcon}>→</Text>
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
  },
  header: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#0A2A66',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#202124',
  },
  userRole: {
    fontSize: 13,
    color: '#7A7A7A',
    marginTop: 2,
    maxWidth: 220,
  },
  notificationBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#DADCE0',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  notificationText: {
    fontSize: 18,
  },
  dateTabsContainer: {
    paddingVertical: 22,
  },
  dateCard: {
    width: 78,
    height: 82,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E3E5E8',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activeDateCard: {
    backgroundColor: '#3D82F6',
    borderColor: '#3D82F6',
  },
  dateDay: {
    fontSize: 24,
    fontWeight: '600',
    color: '#444',
  },
  dateWeek: {
    fontSize: 18,
    color: '#666',
    marginTop: 4,
  },
  activeDateText: {
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#222',
    marginBottom: 18,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  infoCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#EAF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconText: {
    fontSize: 22,
    color: '#3D82F6',
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: 14,
  },
  cardMainValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111',
    marginBottom: 10,
  },
  cardSubValue: {
    fontSize: 16,
    color: '#666',
  },
  bigNumber: {
    fontSize: 38,
    fontWeight: '800',
    color: '#111',
    marginBottom: 6,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  viewAll: {
    fontSize: 16,
    color: '#3D82F6',
    fontWeight: '600',
  },
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBoxSmall: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EAF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F1F1F',
  },
  activityDate: {
    fontSize: 15,
    color: '#A0A0A0',
    marginTop: 4,
  },
  activityRight: {
    alignItems: 'flex-end',
  },
  activityTime: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F1F1F',
  },
  activityStatusLate: {
    marginTop: 4,
    fontSize: 15,
    color: '#A0A0A0',
  },
  activityStatusOnTime: {
    marginTop: 4,
    fontSize: 15,
    color: '#A0A0A0',
  },
  checkInButton: {
    marginTop: 8,
    marginBottom: 26,
    backgroundColor: '#3D82F6',
    borderRadius: 16,
    height: 72,
    justifyContent: 'center',
    paddingHorizontal: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  checkInButtonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  swipeThumb: {
    position: 'absolute',
    left: 10,
    top: 10,
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkIcon: {
    fontSize: 30,
    color: '#3D82F6',
    fontWeight: '700',
  },
  bottomNav: {
    height: 90,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
    elevation: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 70,
  },
  navIconWrap: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  lottieIcon: {
    width: 28,
    height: 28,
  },
  activeTabLabel: {
    fontSize: 12,
    color: '#3D82F6',
    fontWeight: '700',
    textAlign: 'center',
    minHeight: 16,
  },
  tabLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    textAlign: 'center',
    minHeight: 16,
  },
});