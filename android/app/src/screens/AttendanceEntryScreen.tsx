import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainTabParamList, RootStackParamList } from '../types/navigation';
import api from '../services/api';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'AttendanceEntry'>,
  NativeStackScreenProps<RootStackParamList>
>;

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatTime = (date: Date): string => {
  const hours = `${date.getHours()}`.padStart(2, '0');
  const minutes = `${date.getMinutes()}`.padStart(2, '0');
  return `${hours}:${minutes}`;
};

const AttendanceEntryScreen: React.FC<Props> = ({ route, navigation }) => {
  const { userName, userEmail } = route.params || {};

  const [attendanceDateObj, setAttendanceDateObj] = useState(new Date());
  const [checkInObj, setCheckInObj] = useState(new Date());
  const [checkOutObj, setCheckOutObj] = useState(new Date());
  const [notes, setNotes] = useState('');
  const [savingManual, setSavingManual] = useState(false);

  const [showAttendanceDatePicker, setShowAttendanceDatePicker] = useState(false);
  const [showCheckInPicker, setShowCheckInPicker] = useState(false);
  const [showCheckOutPicker, setShowCheckOutPicker] = useState(false);

  const attendanceDate = useMemo(
    () => formatDate(attendanceDateObj),
    [attendanceDateObj]
  );
  const checkInTime = useMemo(() => formatTime(checkInObj), [checkInObj]);
  const checkOutTime = useMemo(() => formatTime(checkOutObj), [checkOutObj]);

  const combineDateAndTime = (dateObj: Date, timeObj: Date): string => {
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth();
    const day = dateObj.getDate();
    const hours = timeObj.getHours();
    const minutes = timeObj.getMinutes();

    const combined = new Date(year, month, day, hours, minutes, 0);
    return combined.toISOString();
  };

  const onAttendanceDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date
  ): void => {
    if (Platform.OS === 'android') {
      setShowAttendanceDatePicker(false);
    }
    if (event.type === 'set' && selectedDate) {
      setAttendanceDateObj(selectedDate);
    }
  };

  const onCheckInChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date
  ): void => {
    if (Platform.OS === 'android') {
      setShowCheckInPicker(false);
    }
    if (event.type === 'set' && selectedDate) {
      setCheckInObj(selectedDate);
    }
  };

  const onCheckOutChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date
  ): void => {
    if (Platform.OS === 'android') {
      setShowCheckOutPicker(false);
    }
    if (event.type === 'set' && selectedDate) {
      setCheckOutObj(selectedDate);
    }
  };

  const handleSaveManualAttendance = async (): Promise<void> => {
    if (!userName || !userEmail) {
      Alert.alert('Error', 'User details are missing');
      return;
    }

    const checkInIso = combineDateAndTime(attendanceDateObj, checkInObj);
    const checkOutIso = combineDateAndTime(attendanceDateObj, checkOutObj);

    if (new Date(checkOutIso) <= new Date(checkInIso)) {
      Alert.alert('Validation', 'Check-out time must be later than check-in time');
      return;
    }

    try {
      setSavingManual(true);

      const response = await api.post('/attendance/manual', {
        employee_name: userName,
        employee_email: userEmail,
        attendance_date: attendanceDate,
        check_in_time: checkInIso,
        check_out_time: checkOutIso,
        notes,
      });

      if (response.data?.success) {
        Alert.alert('Success', 'Manual attendance saved successfully');
        setNotes('');
      } else {
        Alert.alert('Error', 'Failed to save manual attendance');
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to save manual attendance'
      );
    } finally {
      setSavingManual(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <Text style={styles.screenTitle}>Attendance</Text>
        <Text style={styles.screenSubTitle}>
          Manage manual attendance and leave requests
        </Text>

        <View style={styles.manualCard}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardTitle}>Manual Attendance</Text>
              <Text style={styles.cardSubTitle}>
                Add attendance manually with date and timings
              </Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Entry</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfBlock}>
              <Text style={styles.label}>Attendance Date</Text>
              <TouchableOpacity
                style={styles.inputButton}
                onPress={() => setShowAttendanceDatePicker(true)}
              >
                <Text style={styles.inputButtonText}>{attendanceDate}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.halfBlock}>
              <Text style={styles.label}>Check In</Text>
              <TouchableOpacity
                style={styles.inputButton}
                onPress={() => setShowCheckInPicker(true)}
              >
                <Text style={styles.inputButtonText}>{checkInTime}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfBlock}>
              <Text style={styles.label}>Check Out</Text>
              <TouchableOpacity
                style={styles.inputButton}
                onPress={() => setShowCheckOutPicker(true)}
              >
                <Text style={styles.inputButtonText}>{checkOutTime}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.halfBlock}>
              <Text style={styles.label}>Status</Text>
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>Completed</Text>
              </View>
            </View>
          </View>

          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Enter notes for this attendance"
            value={notes}
            onChangeText={setNotes}
            multiline
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleSaveManualAttendance}
            disabled={savingManual}
          >
            <Text style={styles.primaryButtonText}>
              {savingManual ? 'Saving...' : 'Save Manual Attendance'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.leaveCard}
          onPress={() =>
            navigation.navigate('LeaveRequestScreen', {
              userName,
              userEmail,
            })
          }
        >
          <View style={styles.leaveIconWrap}>
            <Text style={styles.leaveIcon}>✈️</Text>
          </View>

          <View style={styles.leaveContent}>
            <Text style={styles.leaveTitle}>Leave Request</Text>
            <Text style={styles.leaveSubTitle}>
              Create a new leave request and track approval status
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        {showAttendanceDatePicker && (
          <DateTimePicker
            value={attendanceDateObj}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onAttendanceDateChange}
          />
        )}

        {showCheckInPicker && (
          <DateTimePicker
            value={checkInObj}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onCheckInChange}
          />
        )}

        {showCheckOutPicker && (
          <DateTimePicker
            value={checkOutObj}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onCheckOutChange}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default AttendanceEntryScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  container: {
    padding: 18,
    paddingBottom: 32,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
  },
  screenSubTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 6,
    marginBottom: 18,
  },
  manualCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  cardSubTitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
    maxWidth: 240,
  },
  badge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: '#4F46E5',
    fontSize: 12,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfBlock: {
    width: '48%',
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputButton: {
    borderWidth: 1,
    borderColor: '#D6DEEB',
    borderRadius: 14,
    backgroundColor: '#F9FBFF',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  inputButtonText: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
  infoBox: {
    borderWidth: 1,
    borderColor: '#D6DEEB',
    borderRadius: 14,
    backgroundColor: '#F3FDF7',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  infoText: {
    fontSize: 15,
    color: '#15803D',
    fontWeight: '700',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#D6DEEB',
    borderRadius: 14,
    backgroundColor: '#F9FBFF',
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 90,
    textAlignVertical: 'top',
    fontSize: 15,
    color: '#111827',
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  leaveCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  leaveIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  leaveIcon: {
    fontSize: 22,
  },
  leaveContent: {
    flex: 1,
  },
  leaveTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  leaveSubTitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  arrow: {
    fontSize: 30,
    color: '#9CA3AF',
    marginLeft: 10,
  },
});