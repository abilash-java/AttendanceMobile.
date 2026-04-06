import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  TextInput,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { RootStackParamList } from '../types/navigation';
import api from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'ManualAttendanceScreen'>;

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatTime = (date: Date): string => {
  const hours = date.getHours();
  const minutes = `${date.getMinutes()}`.padStart(2, '0');
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  return `${`${displayHour}`.padStart(2, '0')}:${minutes} ${ampm}`;
};

const toIsoWithDateTime = (dateObj: Date, hour: number, minute: number): string => {
  const combined = new Date(
    dateObj.getFullYear(),
    dateObj.getMonth(),
    dateObj.getDate(),
    hour,
    minute,
    0
  );
  return combined.toISOString();
};

const buildCalendarDays = (date: Date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const result: Array<number | null> = [];

  for (let i = 0; i < firstDay; i += 1) result.push(null);
  for (let d = 1; d <= totalDays; d += 1) result.push(d);
  while (result.length % 7 !== 0) result.push(null);

  return result;
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const AttendanceIcon = () => (
  <Svg width={30} height={30} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="4" width="18" height="17" rx="3" stroke="#4F46E5" strokeWidth="1.8" />
    <Path d="M8 2V6" stroke="#4F46E5" strokeWidth="1.8" strokeLinecap="round" />
    <Path d="M16 2V6" stroke="#4F46E5" strokeWidth="1.8" strokeLinecap="round" />
    <Path d="M3 9H21" stroke="#4F46E5" strokeWidth="1.8" />
    <Circle cx="9" cy="14" r="1" fill="#4F46E5" />
    <Circle cx="13" cy="14" r="1" fill="#4F46E5" />
    <Circle cx="17" cy="14" r="1" fill="#4F46E5" />
  </Svg>
);

const ManualAttendanceScreen: React.FC<Props> = ({ route, navigation }) => {
  const { userName, userEmail } = route.params || {};

  const [attendanceDateObj, setAttendanceDateObj] = useState(new Date());
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);

  const [showCheckInPicker, setShowCheckInPicker] = useState(false);
  const [showCheckOutPicker, setShowCheckOutPicker] = useState(false);

  const [checkInHour, setCheckInHour] = useState(9);
  const [checkInMinute, setCheckInMinute] = useState(0);
  const [checkInAmPm, setCheckInAmPm] = useState<'AM' | 'PM'>('AM');

  const [checkOutHour, setCheckOutHour] = useState(6);
  const [checkOutMinute, setCheckOutMinute] = useState(0);
  const [checkOutAmPm, setCheckOutAmPm] = useState<'AM' | 'PM'>('PM');

  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<'Completed' | 'Incomplete'>('Incomplete');

  const attendanceDate = useMemo(() => formatDate(attendanceDateObj), [attendanceDateObj]);
  const calendarDays = useMemo(() => buildCalendarDays(calendarMonth), [calendarMonth]);

  const checkInText = useMemo(() => {
    const d = new Date();
    let hour24 = checkInHour % 12;
    if (checkInAmPm === 'PM') hour24 += 12;
    d.setHours(hour24, checkInMinute, 0, 0);
    return formatTime(d);
  }, [checkInHour, checkInMinute, checkInAmPm]);

  const checkOutText = useMemo(() => {
    const d = new Date();
    let hour24 = checkOutHour % 12;
    if (checkOutAmPm === 'PM') hour24 += 12;
    d.setHours(hour24, checkOutMinute, 0, 0);
    return formatTime(d);
  }, [checkOutHour, checkOutMinute, checkOutAmPm]);

  const currentStatus = useMemo(() => {
    return checkInText && checkOutText ? 'Completed' : 'Incomplete';
  }, [checkInText, checkOutText]);

  const submitAttendance = async () => {
    if (!userName || !userEmail) {
      Alert.alert('Error', 'User details are missing');
      return;
    }

    let checkIn24 = checkInHour % 12;
    if (checkInAmPm === 'PM') checkIn24 += 12;

    let checkOut24 = checkOutHour % 12;
    if (checkOutAmPm === 'PM') checkOut24 += 12;

    const checkInIso = toIsoWithDateTime(attendanceDateObj, checkIn24, checkInMinute);
    const checkOutIso = toIsoWithDateTime(attendanceDateObj, checkOut24, checkOutMinute);

    if (new Date(checkOutIso) <= new Date(checkInIso)) {
      Alert.alert('Validation', 'Check-out time must be later than check-in time');
      return;
    }

    try {
      setSaving(true);

      const response = await api.post('/attendance/manual', {
        employee_name: userName,
        employee_email: userEmail,
        attendance_date: attendanceDate,
        check_in_time: checkInIso,
        check_out_time: checkOutIso,
        notes,
      });

      if (response.data?.success) {
        setStatus('Completed');
        Alert.alert('Success', 'Manual attendance saved successfully');
      } else {
        setStatus('Incomplete');
        Alert.alert('Error', 'Failed to save manual attendance');
      }
    } catch (error: any) {
      setStatus('Incomplete');
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to save manual attendance'
      );
    } finally {
      setSaving(false);
    }
  };

  const renderCalendar = () => {
    if (!showCalendar) return null;

    return (
      <View style={styles.inlineCard}>
        <View style={styles.calendarHeader}>
          <TouchableOpacity
            onPress={() =>
              setCalendarMonth(
                new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
              )
            }
          >
            <Text style={styles.calendarNav}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.calendarMonthText}>
            {monthNames[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
          </Text>

          <TouchableOpacity
            onPress={() =>
              setCalendarMonth(
                new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
              )
            }
          >
            <Text style={styles.calendarNav}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.weekHeaderRow}>
          {weekDays.map(day => (
            <Text key={day} style={styles.weekHeaderText}>
              {day}
            </Text>
          ))}
        </View>

        <View style={styles.calendarGrid}>
          {calendarDays.map((day, index) => {
            if (!day) {
              return <View key={`empty-${index}`} style={styles.dayCell} />;
            }

            const current = new Date(
              calendarMonth.getFullYear(),
              calendarMonth.getMonth(),
              day
            );
            const isSelected = isSameDay(current, attendanceDateObj);

            return (
              <TouchableOpacity
                key={`${day}-${index}`}
                style={[styles.dayCell, isSelected && styles.selectedDayCell]}
                onPress={() => {
                  setAttendanceDateObj(current);
                  setShowCalendar(false);
                }}
              >
                <Text
                  style={[
                    styles.dayCellText,
                    isSelected && styles.selectedDayCellText,
                  ]}
                >
                  {day}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderTimePicker = (
    type: 'checkin' | 'checkout',
    hour: number,
    minute: number,
    ampm: 'AM' | 'PM',
    setHour: (v: number) => void,
    setMinute: (v: number) => void,
    setAmPm: (v: 'AM' | 'PM') => void
  ) => {
    const visible = type === 'checkin' ? showCheckInPicker : showCheckOutPicker;
    if (!visible) return null;

    return (
      <View style={styles.inlineCard}>
        <Text style={styles.inlineTitle}>
          {type === 'checkin' ? 'Select Check In Time' : 'Select Check Out Time'}
        </Text>

        <View style={styles.timeRow}>
          <View style={styles.timeColumn}>
            <Text style={styles.timeLabel}>Hour</Text>
            <ScrollView style={styles.timeList} nestedScrollEnabled>
              {Array.from({ length: 12 }, (_, i) => i + 1).map(item => (
                <TouchableOpacity
                  key={item}
                  style={[styles.timeItem, hour === item && styles.timeItemActive]}
                  onPress={() => setHour(item)}
                >
                  <Text
                    style={[
                      styles.timeItemText,
                      hour === item && styles.timeItemTextActive,
                    ]}
                  >
                    {`${item}`.padStart(2, '0')}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.timeColumn}>
            <Text style={styles.timeLabel}>Minute</Text>
            <ScrollView style={styles.timeList} nestedScrollEnabled>
              {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(item => (
                <TouchableOpacity
                  key={item}
                  style={[styles.timeItem, minute === item && styles.timeItemActive]}
                  onPress={() => setMinute(item)}
                >
                  <Text
                    style={[
                      styles.timeItemText,
                      minute === item && styles.timeItemTextActive,
                    ]}
                  >
                    {`${item}`.padStart(2, '0')}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.timeColumn}>
            <Text style={styles.timeLabel}>AM/PM</Text>
            <View>
              {(['AM', 'PM'] as const).map(item => (
                <TouchableOpacity
                  key={item}
                  style={[styles.timeItem, ampm === item && styles.timeItemActive]}
                  onPress={() => setAmPm(item)}
                >
                  <Text
                    style={[
                      styles.timeItemText,
                      ampm === item && styles.timeItemTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.closeInlineButton}
          onPress={() =>
            type === 'checkin' ? setShowCheckInPicker(false) : setShowCheckOutPicker(false)
          }
        >
          <Text style={styles.closeInlineButtonText}>Done</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.headerCard}>
          <View style={styles.headerIconWrap}>
            <AttendanceIcon />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Manual Attendance</Text>
            <Text style={styles.subTitle}>
              Add or update attendance for a selected date
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <View style={styles.fieldCard}>
            <Text style={styles.fieldLabel}>Attendance Date</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => {
                setShowCalendar(!showCalendar);
                setShowCheckInPicker(false);
                setShowCheckOutPicker(false);
              }}
            >
              <Text style={styles.pickerText}>{attendanceDate}</Text>
              <Text style={styles.pickerArrow}>⌄</Text>
            </TouchableOpacity>
          </View>

          {renderCalendar()}

          <View style={styles.fieldCard}>
            <Text style={styles.fieldLabel}>Check In</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => {
                setShowCheckInPicker(!showCheckInPicker);
                setShowCalendar(false);
                setShowCheckOutPicker(false);
              }}
            >
              <Text style={styles.pickerText}>{checkInText}</Text>
              <Text style={styles.pickerArrow}>⌄</Text>
            </TouchableOpacity>
          </View>

          {renderTimePicker(
            'checkin',
            checkInHour,
            checkInMinute,
            checkInAmPm,
            setCheckInHour,
            setCheckInMinute,
            setCheckInAmPm
          )}

          <View style={styles.fieldCard}>
            <Text style={styles.fieldLabel}>Check Out</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => {
                setShowCheckOutPicker(!showCheckOutPicker);
                setShowCalendar(false);
                setShowCheckInPicker(false);
              }}
            >
              <Text style={styles.pickerText}>{checkOutText}</Text>
              <Text style={styles.pickerArrow}>⌄</Text>
            </TouchableOpacity>
          </View>

          {renderTimePicker(
            'checkout',
            checkOutHour,
            checkOutMinute,
            checkOutAmPm,
            setCheckOutHour,
            setCheckOutMinute,
            setCheckOutAmPm
          )}

          <View style={styles.fieldCard}>
            <Text style={styles.fieldLabel}>Notes</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Enter notes"
              value={notes}
              onChangeText={setNotes}
              multiline
            />
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Status</Text>
            <View
              style={[
                styles.statusChip,
                currentStatus === 'Completed'
                  ? styles.completedChip
                  : styles.incompleteChip,
              ]}
            >
              <Text
                style={[
                  styles.statusChipText,
                  currentStatus === 'Completed'
                    ? styles.completedChipText
                    : styles.incompleteChipText,
                ]}
              >
                {status || currentStatus}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={submitAttendance}
            disabled={saving}
          >
            <Text style={styles.submitButtonText}>
              {saving ? 'Saving...' : 'Submit Attendance'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ManualAttendanceScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F8FC',
  },
  container: {
    padding: 18,
    paddingBottom: 30,
  },
  topRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 28,
    color: '#111827',
    marginTop: -2,
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
  },
  subTitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
  },
  fieldCard: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  fieldLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 6,
    fontWeight: '600',
  },
  pickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerText: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '700',
  },
  pickerArrow: {
    fontSize: 18,
    color: '#6B7280',
  },
  inlineCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
  },
  inlineTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calendarMonthText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  calendarNav: {
    fontSize: 24,
    color: '#4F46E5',
    fontWeight: '700',
    paddingHorizontal: 8,
  },
  weekHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 8,
  },
  weekHeaderText: {
    width: '14.2%',
    textAlign: 'center',
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  dayCellText: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  selectedDayCell: {
    backgroundColor: '#5B5CEB',
    borderRadius: 20,
  },
  selectedDayCellText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeColumn: {
    width: '31%',
  },
  timeLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
    fontWeight: '700',
  },
  timeList: {
    maxHeight: 180,
  },
  timeItem: {
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  timeItemActive: {
    backgroundColor: '#5B5CEB',
  },
  timeItemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  timeItemTextActive: {
    color: '#FFFFFF',
  },
  closeInlineButton: {
    alignSelf: 'flex-end',
    marginTop: 10,
  },
  closeInlineButtonText: {
    color: '#4F46E5',
    fontSize: 13,
    fontWeight: '700',
  },
  notesInput: {
    minHeight: 90,
    fontSize: 15,
    color: '#111827',
    textAlignVertical: 'top',
    padding: 0,
  },
  statusRow: {
    marginTop: 4,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  statusChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  completedChip: {
    backgroundColor: '#DCFCE7',
  },
  incompleteChip: {
    backgroundColor: '#FEF3C7',
  },
  statusChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  completedChipText: {
    color: '#15803D',
  },
  incompleteChipText: {
    color: '#B45309',
  },
  submitButton: {
    backgroundColor: '#5B5CEB',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});