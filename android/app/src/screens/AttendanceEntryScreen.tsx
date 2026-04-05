import React, { useMemo, useState } from 'react';
import {
    SafeAreaView,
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
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types/navigation';
import api from '../services/api';

type Props = BottomTabScreenProps<MainTabParamList, 'AttendanceEntry'>;

const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const AttendanceEntryScreen: React.FC<Props> = ({ route, navigation }) => {
    const initialName = route.params?.userName || '';
    const initialEmail = route.params?.userEmail || '';

    const [employeeName, setEmployeeName] = useState(initialName);
    const [employeeEmail, setEmployeeEmail] = useState(initialEmail);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [hoursWorked, setHoursWorked] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);

    const attendanceDate = useMemo(() => formatDate(selectedDate), [selectedDate]);

    const onDateChange = (event: DateTimePickerEvent, date?: Date): void => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }

        if (event.type === 'set' && date) {
            setSelectedDate(date);
        }
    };

    const openDatePicker = (): void => {
        setShowDatePicker(true);
    };

    const handleSubmit = async (): Promise<void> => {
        if (!employeeName || !attendanceDate || !hoursWorked) {
            Alert.alert('Validation', 'Please fill all required fields');
            return;
        }

        const parsedHours = Number(hoursWorked);

        if (Number.isNaN(parsedHours) || parsedHours <= 0 || parsedHours > 24) {
            Alert.alert('Validation', 'Please enter valid hours between 0 and 24');
            return;
        }

        try {
            setLoading(true);

            const response = await api.post('/attendance', {
                employee_name: employeeName,
                employee_email: employeeEmail,
                attendance_date: attendanceDate,
                hours_worked: parsedHours,
                notes,
            });

            if (response.data.success) {
                Alert.alert('Success', 'Attendance submitted successfully');
                navigation.navigate('Home', {
                    userName: employeeName,
                    userEmail: employeeEmail,
                    accessToken: '',
                    photo: route.params?.photo || '',
                });
            } else {
                Alert.alert('Error', 'Failed to submit attendance');
            }
        } catch (error: any) {
            Alert.alert(
                'Error',
                error?.response?.data?.message || 'Something went wrong'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.title}>Attendance Entry</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Employee Name *"
                    value={employeeName}
                    onChangeText={setEmployeeName}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Employee Email"
                    value={employeeEmail}
                    onChangeText={setEmployeeEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Attendance Date *</Text>
                <TouchableOpacity style={styles.dateInput} onPress={openDatePicker}>
                    <Text style={styles.dateInputText}>{attendanceDate}</Text>
                </TouchableOpacity>

                {showDatePicker && (
                    <DateTimePicker
                        value={selectedDate}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={onDateChange}
                    />
                )}

                <TextInput
                    style={styles.input}
                    placeholder="Hours Worked *"
                    value={hoursWorked}
                    onChangeText={setHoursWorked}
                    keyboardType="numeric"
                />

                <TextInput
                    style={[styles.input, styles.notesInput]}
                    placeholder="Notes"
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                />

                <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    <Text style={styles.submitButtonText}>
                        {loading ? 'Submitting...' : 'Submit Attendance'}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default AttendanceEntryScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F4F7FB',
    },
    container: {
        padding: 20,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: '#1C2B4A',
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#243B6B',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#D6DEEB',
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 14,
        paddingVertical: 14,
        fontSize: 15,
        color: '#111827',
        marginBottom: 15,
    },
    dateInput: {
        borderWidth: 1,
        borderColor: '#D6DEEB',
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 14,
        paddingVertical: 16,
        marginBottom: 15,
    },
    dateInputText: {
        fontSize: 15,
        color: '#111827',
    },
    notesInput: {
        height: 100,
        textAlignVertical: 'top',
    },
    submitButton: {
        backgroundColor: '#0A2A66',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
    },
    submitButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
});