import React, { useCallback, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types/navigation';
import api from '../services/api';

type Props = BottomTabScreenProps<MainTabParamList, 'Home'>;

type DashboardRecord = {
  id: number;
  employee_name: string;
  employee_email: string;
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

const HomeScreen: React.FC<Props> = ({ route }) => {
  const { userName, userEmail, photo } = route.params;

  const [loading, setLoading] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);

  const loadDashboard = async (): Promise<void> => {
    if (!userEmail) return;

    try {
      setLoading(true);

      const response = await api.get('/attendance/dashboard', {
        params: { email: userEmail },
      });

      if (response.data?.success) {
        setDashboard(response.data.data);
      } else {
        Alert.alert('Error', 'Failed to load dashboard');
      }
    } catch (error: any) {
      console.log('Dashboard error:', error?.response?.data || error?.message);
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to load dashboard'
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [userEmail])
  );

  const handleCheckIn = async (): Promise<void> => {
    if (!userEmail || checkingIn) return;

    try {
      setCheckingIn(true);

      const response = await api.post('/attendance/checkin', {
        employee_name: userName,
        employee_email: userEmail,
      });

      if (response.data?.success) {
        Alert.alert('Success', 'Check-in time logged successfully');
        await loadDashboard();
      } else {
        Alert.alert('Error', 'Check-in failed');
      }
    } catch (error: any) {
      console.log('Check-in error:', error?.response?.data || error?.message);
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Check-in failed'
      );
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCheckOut = async (): Promise<void> => {
    if (!userEmail || checkingOut) return;

    try {
      setCheckingOut(true);

      const response = await api.post('/attendance/checkout', {
        employee_email: userEmail,
      });

      if (response.data?.success) {
        Alert.alert('Success', 'Check-out time logged successfully');
        await loadDashboard();
      } else {
        Alert.alert('Error', 'Check-out failed');
      }
    } catch (error: any) {
      console.log('Check-out error:', error?.response?.data || error?.message);
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Check-out failed'
      );
    } finally {
      setCheckingOut(false);
    }
  };

  const formatTime = (value?: string | null) => {
    if (!value) return 'Pending';
    return new Date(value).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDateLabel = (value: string) => {
    const date = new Date(value);
    return {
      day: date.getDate().toString().padStart(2, '0'),
      week: date.toLocaleDateString('en-US', { weekday: 'short' }),
    };
  };

  const firstLetter = userName ? userName.charAt(0).toUpperCase() : 'U';
  const todayRecord = dashboard?.todayRecord;
  const dateTabs = dashboard?.dateTabs || [];
  const recentActivity = dashboard?.recentActivity || [];

  const canCheckIn = !todayRecord?.check_in_time;
  const canCheckOut =
    !!todayRecord?.check_in_time && !todayRecord?.check_out_time;

  if (loading && !dashboard) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.profileSection}>
            {photo ? (
              <Image source={{ uri: photo }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarText}>{firstLetter}</Text>
              </View>
            )}

            <View>
              <Text style={styles.userName}>{userName}</Text>
              <Text style={styles.userEmail}>{userEmail || 'Employee'}</Text>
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
          {dateTabs.length > 0 ? (
            dateTabs.map((item, index) => {
              const label = formatDateLabel(item.date);
              return (
                <View key={index} style={styles.dateCard}>
                  <Text style={styles.dateDay}>{label.day}</Text>
                  <Text style={styles.dateWeek}>{label.week}</Text>
                </View>
              );
            })
          ) : (
            <View style={styles.dateCard}>
              <Text style={styles.dateDay}>--</Text>
              <Text style={styles.dateWeek}>No Data</Text>
            </View>
          )}
        </ScrollView>

        <Text style={styles.sectionTitle}>Today Attendance</Text>

        <View style={styles.row}>
          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>↗</Text>
            </View>
            <Text style={styles.cardTitle}>Check In</Text>
            <Text style={styles.cardValue}>
              {formatTime(todayRecord?.check_in_time)}
            </Text>
            <Text style={styles.cardSubText}>
              {todayRecord?.check_in_time ? 'Logged' : 'Pending'}
            </Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>↙</Text>
            </View>
            <Text style={styles.cardTitle}>Check Out</Text>
            <Text style={styles.cardValue}>
              {formatTime(todayRecord?.check_out_time)}
            </Text>
            <Text style={styles.cardSubText}>
              {todayRecord?.check_out_time
                ? `${todayRecord?.total_hours || 0} hrs`
                : 'Pending'}
            </Text>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>📅</Text>
            </View>
            <Text style={styles.cardTitle}>Total Working Days</Text>
            <Text style={styles.bigNumber}>
              {dashboard?.totalWorkingDays || 0}
            </Text>
            <Text style={styles.cardSubText}>Days</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>🗓</Text>
            </View>
            <Text style={styles.cardTitle}>Actual Present Days</Text>
            <Text style={styles.bigNumber}>
              {dashboard?.actualPresentDays || 0}
            </Text>
            <Text style={styles.cardSubText}>Days</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Your Activity</Text>

        {recentActivity.length > 0 ? (
          recentActivity.map(item => (
            <View key={item.id} style={styles.activityCard}>
              <View style={styles.activityLeft}>
                <View style={styles.activityIconBox}>
                  <Text style={styles.iconText}>↗</Text>
                </View>
                <View>
                  <Text style={styles.activityTitle}>
                    {item.status || 'Pending'}
                  </Text>
                  <Text style={styles.activityDate}>{item.attendance_date}</Text>
                </View>
              </View>

              <View style={styles.activityRight}>
                <Text style={styles.activityTime}>
                  {formatTime(item.check_in_time)}
                </Text>
                <Text style={styles.activitySub}>
                  {item.check_out_time
                    ? `Out: ${formatTime(item.check_out_time)}`
                    : 'Pending'}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.activityCard}>
            <Text style={styles.activityDate}>No activity yet</Text>
          </View>
        )}

{canCheckIn && (
  <TouchableOpacity
    style={[styles.actionButton, styles.checkInButton]}
    onPress={handleCheckIn}
    disabled={checkingIn}
  >
    <Text style={styles.actionButtonText}>
      {checkingIn ? 'Checking In...' : 'Check In'}
    </Text>
  </TouchableOpacity>
)}

{canCheckOut && (
  <TouchableOpacity
    style={[styles.actionButton, styles.checkOutButton]}
    onPress={handleCheckOut}
    disabled={checkingOut}
  >
    <Text style={styles.actionButtonText}>
      {checkingOut ? 'Checking Out...' : 'Check Out'}
    </Text>
  </TouchableOpacity>
)}

{!canCheckIn && !canCheckOut && todayRecord?.check_out_time && (
  <View style={styles.completedBox}>
    <Text style={styles.completedText}>Today attendance completed</Text>
  </View>
)}
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F6F8',
  },
  loaderWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 12,
  },
  avatarFallback: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#0A2A66',
    justifyContent: 'center',
    alignItems: 'center',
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
    color: '#1F2937',
  },
  userEmail: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
    maxWidth: 220,
  },
  notificationBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationText: {
    fontSize: 18,
  },
  dateTabsContainer: {
    paddingVertical: 22,
  },
  dateCard: {
    width: 82,
    height: 84,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dateDay: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  dateWeek: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  infoCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#EAF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconText: {
    fontSize: 22,
    color: '#3B82F6',
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 10,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
  },
  cardSubText: {
    fontSize: 15,
    color: '#6B7280',
  },
  bigNumber: {
    fontSize: 42,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EAF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  activityDate: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  activityRight: {
    alignItems: 'flex-end',
  },
  activityTime: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  activitySub: {
    marginTop: 4,
    fontSize: 14,
    color: '#9CA3AF',
  },
  actionButton: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  checkInButton: {
    backgroundColor: '#2563EB',
  },
  checkOutButton: {
    backgroundColor: '#10B981',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  completedBox: {
    backgroundColor: '#E8F7EE',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  completedText: {
    color: '#10B981',
    fontSize: 17,
    fontWeight: '700',
  },
});