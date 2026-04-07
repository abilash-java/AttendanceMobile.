import React, { useCallback, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types/navigation';
import api from '../services/api';

type Props = BottomTabScreenProps<MainTabParamList, 'History'>;

type DashboardRecord = {
  id: number;
  attendance_date: string;
  check_in_time?: string | null;
  check_out_time?: string | null;
  status?: string | null;
};

const HistoryScreen: React.FC<Props> = ({ route }) => {
  const { userEmail } = route.params;

  const [loading, setLoading] = useState(false);
  const [activity, setActivity] = useState<DashboardRecord[]>([]);

  const formatTime = (value?: string | null) => {
    if (!value) return 'Pending';
    return new Date(value).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const loadHistory = async () => {
    if (!userEmail) return;

    try {
      setLoading(true);
      const response = await api.get('/attendance/dashboard', {
        params: { email: userEmail },
      });

      if (response.data?.success) {
        setActivity(response.data.data?.recentActivity || []);
      }
    } catch (error) {
      console.log('History error:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [userEmail])
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>History</Text>
        <Text style={styles.subTitle}>Your recent attendance activity</Text>

        {loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color="#A855F7" />
          </View>
        ) : activity.length > 0 ? (
          activity.map(item => (
            <View key={item.id} style={styles.card}>
              <View>
                <Text style={styles.cardTitle}>{item.status || 'Pending'}</Text>
                <Text style={styles.cardDate}>{item.attendance_date}</Text>
              </View>

              <View style={styles.rightBlock}>
                <Text style={styles.timeText}>{formatTime(item.check_in_time)}</Text>
                <Text style={styles.subText}>
                  {item.check_out_time ? `Out: ${formatTime(item.check_out_time)}` : 'Pending'}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No activity found</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default HistoryScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#2A145A',
  },
  container: {
    padding: 18,
    paddingBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subTitle: {
    fontSize: 14,
    color: '#DDD6FE',
    marginTop: 6,
    marginBottom: 18,
  },
  loaderWrap: {
    paddingTop: 40,
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#3A1E73',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  cardDate: {
    color: '#C4B5FD',
    fontSize: 13,
    marginTop: 4,
  },
  rightBlock: {
    alignItems: 'flex-end',
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  subText: {
    color: '#C4B5FD',
    fontSize: 12,
    marginTop: 4,
  },
  emptyCard: {
    backgroundColor: '#24114E',
    borderRadius: 20,
    padding: 18,
  },
  emptyText: {
    color: '#DDD6FE',
    fontSize: 14,
  },
});