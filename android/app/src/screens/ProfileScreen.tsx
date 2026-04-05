import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types/navigation';
import { clearSession } from '../utils/session';

type Props = BottomTabScreenProps<MainTabParamList, 'Profile'>;

const ProfileScreen: React.FC<Props> = ({ route, navigation }) => {
  const { userName, userEmail, photo } = route.params;

  const onLogout = async (): Promise<void> => {
    await clearSession();
    await GoogleSignin.signOut();
    Alert.alert('Logged out');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photo} />
        ) : (
          <View style={styles.fallback}>
            <Text style={styles.fallbackText}>
              {userName?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </View>
        )}

        <Text style={styles.name}>{userName}</Text>
        <Text style={styles.email}>{userEmail}</Text>

        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F4F7FB' },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  photo: { width: 96, height: 96, borderRadius: 48, marginBottom: 16 },
  fallback: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#0A2A66',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  fallbackText: { color: '#fff', fontSize: 36, fontWeight: '700' },
  name: { fontSize: 24, fontWeight: '700', color: '#1C2B4A' },
  email: { fontSize: 14, color: '#6B7280', marginTop: 8 },
  logoutBtn: {
    marginTop: 24,
    backgroundColor: '#0A2A66',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  logoutText: { color: '#fff', fontWeight: '700' },
});