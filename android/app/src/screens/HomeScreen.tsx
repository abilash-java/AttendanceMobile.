import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  Animated,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Path, Circle } from 'react-native-svg';
import Geolocation from 'react-native-geolocation-service';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types/navigation';
import api from '../services/api';

type Props = BottomTabScreenProps<MainTabParamList, 'Home'>;

type DashboardRecord = {
  id: number;
  attendance_date: string;
  check_in_time?: string | null;
  check_out_time?: string | null;
  total_hours?: number | null;
  status?: string | null;
};

type DashboardData = {
  todayRecord: DashboardRecord | null;
  totalWorkingDays: number;
  actualPresentDays: number;
  recentActivity: DashboardRecord[];
  dateTabs: { date: string }[];
};

const COLORS = {
  bg: '#24114E',
  card: '#3B1E73',
  cardSoft: '#4A2A91',
  primary: '#8B5CF6',
  primaryDark: '#6D28D9',
  ring: '#D8B4FE',
  text: '#FFFFFF',
  textSoft: '#DDD6FE',
  textMuted: '#C4B5FD',
  badge: '#EC4899',
};

const NotificationIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 18H15M10 21H14M6 17H18L16.5 15.2V10C16.5 7.5 14.8 5.4 12.5 4.8V4.5C12.5 3.7 11.8 3 11 3C10.2 3 9.5 3.7 9.5 4.5V4.8C7.2 5.4 5.5 7.5 5.5 10V15.2L4 17H6Z"
      stroke="#FFFFFF"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LocationPinIcon = () => (
  <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 21C15.5 16.8 18 13.8 18 10.5A6 6 0 1 0 6 10.5C6 13.8 8.5 16.8 12 21Z"
      stroke="#DDD6FE"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="10" r="2.2" fill="#DDD6FE" />
  </Svg>
);

const HandPunchIcon = () => (
  <Svg width={48} height={48} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 11V5.5C9 4.7 9.7 4 10.5 4C11.3 4 12 4.7 12 5.5V10"
      stroke="#FFFFFF"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <Path
      d="M12 10V4.5C12 3.7 12.7 3 13.5 3C14.3 3 15 3.7 15 4.5V10"
      stroke="#FFFFFF"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <Path
      d="M15 10V5.5C15 4.7 15.7 4 16.5 4C17.3 4 18 4.7 18 5.5V12"
      stroke="#FFFFFF"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <Path
      d="M9 9.5V8.5C9 7.7 8.3 7 7.5 7C6.7 7 6 7.7 6 8.5V13.2C6 17 8.6 20 12 20C15.4 20 18 17.2 18 13.5V12"
      stroke="#FFFFFF"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M11 13L13 11"
      stroke="#FFFFFF"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <Path
      d="M13 11V15"
      stroke="#FFFFFF"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </Svg>
);

const CheckInIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke="#67E8F9" strokeWidth="1.8" />
    <Path
      d="M12 8V12L15 14"
      stroke="#67E8F9"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CheckOutIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke="#F59E0B" strokeWidth="1.8" />
    <Path
      d="M12 8V12L9 14"
      stroke="#F59E0B"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const WorkingHoursIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke="#60A5FA" strokeWidth="1.8" />
    <Path
      d="M12 7V12L15 12"
      stroke="#60A5FA"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const HomeScreen: React.FC<Props> = ({ route, navigation }) => {
  const { userName, userEmail, accessToken, photo } = route.params;

  const [loading, setLoading] = useState<boolean>(false);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [checkinLoading, setCheckinLoading] = useState<boolean>(false);
  const [checkoutLoading, setCheckoutLoading] = useState<boolean>(false);
  const [locationText, setLocationText] = useState<string>('Fetching location...');

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [stopwatch, setStopwatch] = useState<string>('00:00:00');

  const todayRecord = dashboard?.todayRecord ?? null;
  const canCheckIn = !todayRecord?.check_in_time;
  const canCheckOut = !!todayRecord?.check_in_time && !todayRecord?.check_out_time;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [pulseAnim]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }, []);

  const formatTime = (value?: string | null): string => {
    if (!value) return '--:--';
    return new Date(value).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const workingHoursText = useMemo(() => {
    if (todayRecord?.total_hours === null || todayRecord?.total_hours === undefined) {
      return '09:00';
    }
    return `${todayRecord.total_hours}`;
  }, [todayRecord]);

  const loadDashboard = useCallback(async () => {
    if (!userEmail) return;

    try {
      setLoading(true);

      const response = await api.get('/attendance/dashboard', {
        params: { email: userEmail },
      });

      if (response.data?.success) {
        setDashboard(response.data.data);
      } else {
        Alert.alert('Error', 'Failed to load the dashboard');
      }
    } catch (error) {
      console.log('Dashboard error:', error);
      Alert.alert('Error', 'Failed to load the dashboard');
    } finally {
      setLoading(false);
    }
  }, [userEmail]);

  const loadUnreadNotifications = useCallback(async () => {
    if (!accessToken) return;

    try {
      const response = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages?q=is:unread&maxResults=20',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();
      setUnreadCount(data?.resultSizeEstimate || 0);
    } catch (error) {
      console.log('Unread mail fetch error:', error);
      setUnreadCount(0);
    }
  }, [accessToken]);

  const requestLocationPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'ios') {
      return true;
    }

    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
    );

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  };

  const reverseGeocode = async (latitude: number, longitude: number) => {
    try {
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
      );

      const data = await response.json();

      const city =
        data?.city ||
        data?.locality ||
        data?.principalSubdivision ||
        '';
      const country = data?.countryName || '';

      const display = [city, country].filter(Boolean).join(', ');
      setLocationText(display || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    } catch (error) {
      console.log('Reverse geocode error:', error);
      setLocationText(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    }
  };

  const loadCurrentLocation = useCallback(async () => {
    try {
      const granted = await requestLocationPermission();

      if (!granted) {
        setLocationText('Location permission denied');
        return;
      }

      Geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords;
          reverseGeocode(latitude, longitude);
        },
        error => {
          console.log('Location error:', error);
          setLocationText('Location unavailable');
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    } catch (error) {
      setLocationText('Location unavailable');
    }
  }, []);

  const handleCheckIn = useCallback(async () => {
    if (!userName || !userEmail) return;

    try {
      setCheckinLoading(true);

      const response = await api.post('/attendance/checkin', {
        employee_name: userName,
        employee_email: userEmail,
      });

      if (response.data?.success) {
        await loadDashboard();
      } else {
        Alert.alert('Error', 'Check in failed');
      }
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.message || 'Check in failed');
    } finally {
      setCheckinLoading(false);
    }
  }, [userName, userEmail, loadDashboard]);

  const handleCheckOut = useCallback(async () => {
    if (!userEmail) return;

    try {
      setCheckoutLoading(true);

      const response = await api.post('/attendance/checkout', {
        employee_email: userEmail,
      });

      if (response.data?.success) {
        await loadDashboard();
      } else {
        Alert.alert('Error', 'Check out failed');
      }
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.message || 'Check out failed');
    } finally {
      setCheckoutLoading(false);
    }
  }, [userEmail, loadDashboard]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (todayRecord?.check_in_time && !todayRecord?.check_out_time) {
      interval = setInterval(() => {
        const start = new Date(todayRecord.check_in_time as string).getTime();
        const now = Date.now();
        const diff = Math.max(0, now - start);

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setStopwatch(
          `${`${hours}`.padStart(2, '0')}:${`${minutes}`.padStart(2, '0')}:${`${seconds}`.padStart(2, '0')}`
        );
      }, 1000);
    } else {
      setStopwatch('00:00:00');
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [todayRecord?.check_in_time, todayRecord?.check_out_time]);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
      loadUnreadNotifications();
      loadCurrentLocation();
    }, [loadDashboard, loadUnreadNotifications, loadCurrentLocation])
  );

  if (loading && !dashboard) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const topDisplayText =
    todayRecord?.check_in_time && !todayRecord?.check_out_time
      ? stopwatch
      : '09:00 AM';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View style={styles.userBlock}>
            {photo ? (
              <Image source={{ uri: photo }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarText}>
                  {userName ? userName.charAt(0).toUpperCase() : 'U'}
                </Text>
              </View>
            )}

            <View style={styles.nameBlock}>
              <Text style={styles.greeting}>{greeting}</Text>
              <Text style={styles.userName}>{userName || 'User'}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() =>
              navigation.navigate('Mail', {
                accessToken,
                userName,
                userEmail,
                photo,
              })
            }
          >
            <NotificationIcon />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Attendance</Text>

        <View style={styles.punchCard}>
          <Text style={styles.mainTopText}>{topDisplayText}</Text>
          <Text style={styles.mainDate}>
            {todayRecord?.attendance_date || new Date().toDateString()}
          </Text>

          {canCheckIn ? (
            <TouchableOpacity onPress={handleCheckIn} disabled={checkinLoading}>
              <Animated.View
                style={[styles.punchOuterCircle, { transform: [{ scale: pulseAnim }] }]}
              >
                <View style={styles.punchInnerCircle}>
                  <HandPunchIcon />
                  <Text style={styles.punchLabel}>
                    {checkinLoading ? 'CHECKING...' : 'PUNCH IN'}
                  </Text>
                </View>
              </Animated.View>
            </TouchableOpacity>
          ) : canCheckOut ? (
            <TouchableOpacity onPress={handleCheckOut} disabled={checkoutLoading}>
              <Animated.View
                style={[styles.punchOuterCircle, { transform: [{ scale: pulseAnim }] }]}
              >
                <View style={styles.punchInnerCircle}>
                  <HandPunchIcon />
                  <Text style={styles.punchLabel}>
                    {checkoutLoading ? 'CHECKING...' : 'PUNCH OUT'}
                  </Text>
                </View>
              </Animated.View>
            </TouchableOpacity>
          ) : (
            <View style={styles.punchOuterCircle}>
              <View style={styles.punchInnerCircle}>
                <Text style={styles.completedText}>Attendance Completed</Text>
              </View>
            </View>
          )}

          <View style={styles.locationRow}>
            <LocationPinIcon />
            <Text style={styles.locationText}>{locationText}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <CheckInIcon />
            <Text style={styles.statValue}>{formatTime(todayRecord?.check_in_time)}</Text>
            <Text style={styles.statLabel}>Check In</Text>
          </View>

          <View style={styles.statCard}>
            <CheckOutIcon />
            <Text style={styles.statValue}>{formatTime(todayRecord?.check_out_time)}</Text>
            <Text style={styles.statLabel}>Check Out</Text>
          </View>

          <View style={styles.statCard}>
            <WorkingHoursIcon />
            <Text style={styles.statValue}>{workingHoursText}</Text>
            <Text style={styles.statLabel}>Working Hrs</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    padding: 18,
    paddingTop: 26,
    paddingBottom: 30,
  },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userBlock: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  nameBlock: {
    marginTop: 14,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginRight: 12,
  },
  avatarFallback: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginRight: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '700',
  },
  greeting: {
    color: COLORS.textSoft,
    fontSize: 14,
    fontWeight: '600',
  },
  userName: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  notificationButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: COLORS.cardSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: COLORS.badge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '700',
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 62,
    marginBottom: 14,
  },
  punchCard: {
    backgroundColor: COLORS.card,
    borderRadius: 28,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  mainTopText: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '800',
  },
  mainDate: {
    color: COLORS.textSoft,
    fontSize: 14,
    marginTop: 4,
    marginBottom: 18,
  },
  punchOuterCircle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 5,
    borderColor: COLORS.ring,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  punchInnerCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  punchLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 10,
  },
  completedText: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    color: COLORS.textSoft,
    fontSize: 13,
    textAlign: 'center',
    marginLeft: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '31.5%',
    backgroundColor: COLORS.card,
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  statValue: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },
});