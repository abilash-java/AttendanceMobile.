import React, { useCallback, useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Path, Rect } from 'react-native-svg';
import { RootStackParamList } from '../types/navigation';
import api from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'LeaveRequestScreen'>;

type LeaveItem = {
  id: number;
  reason: string;
  from_date: string;
  to_date: string;
  status: string;
  leave_type?: string;
};

type FilterType = 'All' | 'Pending' | 'Approved' | 'Rejected';
type LeaveType = 'Casual' | 'Sick';

const COLORS = {
  bg: '#24114E',
  card: '#3B1E73',
  cardSoft: '#4A2A91',
  primary: '#8B5CF6',
  primaryDark: '#6D28D9',
  text: '#FFFFFF',
  textSoft: '#DDD6FE',
  textMuted: '#C4B5FD',
  border: '#5B3C95',
  success: '#16A34A',
  warning: '#D97706',
  danger: '#DC2626',
};

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const buildCalendarDays = (date: Date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const startingWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<number | null> = [];

  for (let i = 0; i < startingWeekday; i += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(day);
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
};

const isSameDay = (a: Date, b: Date): boolean => {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

const LeaveIcon = () => (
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

const LeaveRequestScreen: React.FC<Props> = ({ route, navigation }) => {
  const { userName, userEmail } = route.params || {};

  const [reason, setReason] = useState('');
  const [leaveType, setLeaveType] = useState<LeaveType>('Casual');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const [leaveFromDateObj, setLeaveFromDateObj] = useState(new Date());
  const [leaveToDateObj, setLeaveToDateObj] = useState(new Date());

  const [calendarMode, setCalendarMode] = useState<'from' | 'to' | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const [submittingLeave, setSubmittingLeave] = useState(false);
  const [loadingLeaveList, setLoadingLeaveList] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState<LeaveItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');

  const leaveFromDate = useMemo(
    () => formatDate(leaveFromDateObj),
    [leaveFromDateObj]
  );
  const leaveToDate = useMemo(
    () => formatDate(leaveToDateObj),
    [leaveToDateObj]
  );

  const calendarDays = useMemo(() => buildCalendarDays(calendarMonth), [calendarMonth]);

  const filteredRequests = useMemo(() => {
    if (activeFilter === 'All') return leaveRequests;
    return leaveRequests.filter(item => item.status === activeFilter);
  }, [leaveRequests, activeFilter]);

  const loadLeaveRequests = async (): Promise<void> => {
    if (!userEmail) return;

    try {
      setLoadingLeaveList(true);

      const response = await api.get('/leave-request', {
        params: { email: userEmail },
      });

      if (response.data?.success) {
        setLeaveRequests(response.data.data || []);
      } else {
        setLeaveRequests([]);
      }
    } catch (error) {
      console.log('Leave request fetch error:', error);
      setLeaveRequests([]);
    } finally {
      setLoadingLeaveList(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadLeaveRequests();
    }, [userEmail])
  );

  const openCalendar = (mode: 'from' | 'to') => {
    setCalendarMode(mode);
    setShowTypeDropdown(false);
    setCalendarMonth(mode === 'from' ? leaveFromDateObj : leaveToDateObj);
  };

  const handleSelectDate = (day: number) => {
    const selectedDate = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      day
    );

    if (calendarMode === 'from') {
      setLeaveFromDateObj(selectedDate);
      if (selectedDate > leaveToDateObj) {
        setLeaveToDateObj(selectedDate);
      }
    }

    if (calendarMode === 'to') {
      if (selectedDate < leaveFromDateObj) {
        Alert.alert('Validation', 'To date cannot be earlier than From date');
        return;
      }
      setLeaveToDateObj(selectedDate);
    }

    setCalendarMode(null);
  };

  const handleSubmitLeaveRequest = async (): Promise<void> => {
    if (!userEmail || !reason.trim()) {
      Alert.alert('Validation', 'Reason is required');
      return;
    }

    if (leaveToDateObj < leaveFromDateObj) {
      Alert.alert('Validation', 'To date must be same or after From date');
      return;
    }

    try {
      setSubmittingLeave(true);

      const response = await api.post('/leave-request', {
        employee_name: userName,
        employee_email: userEmail,
        reason: reason.trim(),
        from_date: leaveFromDate,
        to_date: leaveToDate,
        leave_type: leaveType,
      });

      if (response.data?.success) {
        Alert.alert('Success', 'Leave request submitted successfully');
        setReason('');
        setLeaveType('Casual');
        setLeaveFromDateObj(new Date());
        setLeaveToDateObj(new Date());
        setCalendarMode(null);
        await loadLeaveRequests();
      } else {
        Alert.alert('Error', 'Failed to submit leave request');
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to submit leave request'
      );
    } finally {
      setSubmittingLeave(false);
    }
  };

  const statusColor = (status: string): string => {
    if (status === 'Approved') return COLORS.success;
    if (status === 'Rejected') return COLORS.danger;
    return COLORS.warning;
  };

  const renderCalendar = () => {
    if (!calendarMode) return null;

    const selectedDate = calendarMode === 'from' ? leaveFromDateObj : leaveToDateObj;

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

            const isSelected = isSameDay(current, selectedDate);

            return (
              <TouchableOpacity
                key={`${day}-${index}`}
                style={[styles.dayCell, isSelected && styles.selectedDayCell]}
                onPress={() => handleSelectDate(day)}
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

        <TouchableOpacity
          style={styles.closeCalendarButton}
          onPress={() => setCalendarMode(null)}
        >
          <Text style={styles.closeCalendarButtonText}>Close Calendar</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderFilterChip = (label: FilterType) => (
    <TouchableOpacity
      key={label}
      style={[
        styles.filterChip,
        activeFilter === label && styles.filterChipActive,
      ]}
      onPress={() => setActiveFilter(label)}
    >
      <Text
        style={[
          styles.filterChipText,
          activeFilter === label && styles.filterChipTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.screenTitle}>Leave Request</Text>
          <View style={styles.topSpacer} />
        </View>

        <View style={styles.headerCard}>
          <View style={styles.headerIconWrap}>
            <LeaveIcon />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>New Leave</Text>
            <Text style={styles.headerSubTitle}>
              Submit and track your leave requests
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <View style={styles.fieldCard}>
            <Text style={styles.fieldLabel}>Type</Text>

            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => {
                setShowTypeDropdown(!showTypeDropdown);
                setCalendarMode(null);
              }}
            >
              <Text style={styles.dropdownValue}>{leaveType}</Text>
              <Text style={styles.dropdownArrow}>⌄</Text>
            </TouchableOpacity>

            {showTypeDropdown && (
              <View style={styles.dropdownMenu}>
                {(['Casual', 'Sick'] as LeaveType[]).map(item => (
                  <TouchableOpacity
                    key={item}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setLeaveType(item);
                      setShowTypeDropdown(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.fieldCard}>
            <Text style={styles.fieldLabel}>Cause</Text>
            <TextInput
              style={styles.reasonInput}
              placeholder="Enter reason for leave"
              placeholderTextColor={COLORS.textMuted}
              value={reason}
              onChangeText={setReason}
              multiline
            />
          </View>

          <View style={styles.fieldCard}>
            <Text style={styles.fieldLabel}>From</Text>
            <TouchableOpacity
              style={styles.inlinePickerButton}
              onPress={() => openCalendar('from')}
            >
              <Text style={styles.dateValue}>{leaveFromDate}</Text>
              <Text style={styles.dropdownArrow}>⌄</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldCard}>
            <Text style={styles.fieldLabel}>To</Text>
            <TouchableOpacity
              style={styles.inlinePickerButton}
              onPress={() => openCalendar('to')}
            >
              <Text style={styles.dateValue}>{leaveToDate}</Text>
              <Text style={styles.dropdownArrow}>⌄</Text>
            </TouchableOpacity>
          </View>

          {renderCalendar()}

          <TouchableOpacity
            style={styles.applyButton}
            onPress={handleSubmitLeaveRequest}
            disabled={submittingLeave}
          >
            <Text style={styles.applyButtonText}>
              {submittingLeave ? 'Submitting...' : 'Apply Leave'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.listTitle}>Your Requests</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(['All', 'Pending', 'Approved', 'Rejected'] as FilterType[]).map(
            renderFilterChip
          )}
        </ScrollView>

        {loadingLeaveList ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        ) : filteredRequests.length > 0 ? (
          filteredRequests.map(item => (
            <View key={item.id} style={styles.requestCard}>
              <View style={styles.requestTopRow}>
                <View style={styles.requestTextWrap}>
                  <Text style={styles.requestReason}>{item.reason}</Text>
                  <Text style={styles.requestDates}>
                    {item.from_date} - {item.to_date}
                  </Text>
                  <Text style={styles.requestTypeText}>
                    {item.leave_type || 'Casual'}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusChip,
                    { backgroundColor: `${statusColor(item.status)}20` },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusChipText,
                      { color: statusColor(item.status) },
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No leave requests found</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default LeaveRequestScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    padding: 18,
    paddingBottom: 30,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    color: COLORS.text,
    fontSize: 28,
    marginTop: -2,
  },
  screenTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
  },
  topSpacer: {
    width: 42,
  },
  headerCard: {
    backgroundColor: COLORS.cardSoft,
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
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
  },
  headerSubTitle: {
    color: COLORS.textSoft,
    fontSize: 13,
    marginTop: 4,
  },
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 16,
    marginBottom: 18,
  },
  fieldCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    backgroundColor: COLORS.cardSoft,
  },
  fieldLabel: {
    fontSize: 12,
    color: COLORS.textSoft,
    marginBottom: 6,
    fontWeight: '600',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '700',
  },
  dropdownArrow: {
    fontSize: 18,
    color: COLORS.textSoft,
  },
  dropdownMenu: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
  },
  dropdownItem: {
    paddingVertical: 10,
  },
  dropdownItemText: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '600',
  },
  reasonInput: {
    fontSize: 15,
    color: COLORS.text,
    minHeight: 60,
    textAlignVertical: 'top',
    padding: 0,
  },
  inlinePickerButton: {
    paddingVertical: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '700',
  },
  inlineCard: {
    backgroundColor: COLORS.cardSoft,
    borderRadius: 18,
    padding: 14,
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
    color: COLORS.text,
  },
  calendarNav: {
    fontSize: 24,
    color: COLORS.text,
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
    color: COLORS.textSoft,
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
    color: COLORS.text,
    fontWeight: '500',
  },
  selectedDayCell: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
  },
  selectedDayCellText: {
    color: COLORS.text,
    fontWeight: '700',
  },
  closeCalendarButton: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  closeCalendarButtonText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  applyButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  applyButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  listTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  filterRow: {
    paddingBottom: 10,
  },
  filterChip: {
    backgroundColor: COLORS.cardSoft,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 10,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSoft,
  },
  filterChipTextActive: {
    color: COLORS.text,
  },
  loaderWrap: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  requestCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  requestTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requestTextWrap: {
    flex: 1,
    marginRight: 10,
  },
  requestReason: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  requestDates: {
    fontSize: 13,
    color: COLORS.textSoft,
    marginTop: 4,
  },
  requestTypeText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 6,
    fontWeight: '700',
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  statusChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 18,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSoft,
  },
});