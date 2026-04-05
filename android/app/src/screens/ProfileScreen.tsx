import React, { useCallback, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import {
  BottomTabScreenProps,
} from '@react-navigation/bottom-tabs';
import {
  CompositeScreenProps,
  useFocusEffect,
} from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainTabParamList, RootStackParamList } from '../types/navigation';
import api from '../services/api';
import { clearSession } from '../utils/session';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

type ProfileData = {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone_number?: string;
  billing_address?: string;
  mailing_address?: string;
};

const ProfileScreen: React.FC<Props> = ({ route, navigation }) => {
  const { userName, userEmail, photo } = route.params;

  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);

  const loadProfile = async (): Promise<void> => {
    if (!userEmail) {
      return;
    }

    try {
      setLoading(true);

      const response = await api.get('/profile', {
        params: { email: userEmail },
      });

      setProfile(response.data?.data || null);
    } catch (error) {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [userEmail])
  );

  const handleLogout = async (): Promise<void> => {
    try {
      await clearSession();
      await GoogleSignin.signOut();
    } catch (error) {}
  
    navigation.reset({
        index: 0,
        routes: [{ name: 'Splash' }],
      });
  };

  const displayFirstName =
    profile?.first_name || userName?.split(' ')[0] || '';
  const displayLastName =
    profile?.last_name || userName?.split(' ').slice(1).join(' ') || '';
  const displayEmail = profile?.email || userEmail || '';
  const displayPhone = profile?.phone_number || '';
  const displayBilling = profile?.billing_address || '';
  const displayMailing = profile?.mailing_address || '';
  const displayFullName = `${displayFirstName} ${displayLastName}`.trim();

  return (
    <SafeAreaView style={styles.safeArea}>
      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#0A2A66" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.topBar}>
            <Text style={styles.topBarTitle}>Profile</Text>
          </View>

          <View style={styles.headerCard}>
            {photo ? (
              <Image source={{ uri: photo }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarFallbackText}>
                  {(displayFirstName || 'U').charAt(0).toUpperCase()}
                </Text>
              </View>
            )}

            <Text style={styles.nameText}>{displayFullName || 'User'}</Text>
            <Text style={styles.emailText}>{displayEmail}</Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Personal Information</Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('EditProfile', {
                    userName,
                    userEmail,
                    photo,
                  })
                }
              >
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.itemRow}>
              <Text style={styles.itemLabel}>First Name</Text>
              <Text style={styles.itemValue}>{displayFirstName || '-'}</Text>
            </View>

            <View style={styles.itemRow}>
              <Text style={styles.itemLabel}>Last Name</Text>
              <Text style={styles.itemValue}>{displayLastName || '-'}</Text>
            </View>

            <View style={styles.itemRow}>
              <Text style={styles.itemLabel}>Email Address</Text>
              <Text style={styles.itemValue}>{displayEmail || '-'}</Text>
            </View>

            <View style={styles.itemRow}>
              <Text style={styles.itemLabel}>Phone Number</Text>
              <Text style={styles.itemValue}>{displayPhone || '-'}</Text>
            </View>

            <View style={styles.itemRow}>
              <Text style={styles.itemLabel}>Billing Address</Text>
              <Text style={styles.itemValue}>{displayBilling || '-'}</Text>
            </View>

            <View style={styles.itemRow}>
              <Text style={styles.itemLabel}>Mailing Address</Text>
              <Text style={styles.itemValue}>{displayMailing || '-'}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.signOutButton} onPress={handleLogout}>
            <Text style={styles.signOutText}>Sign out</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  loaderWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    paddingBottom: 30,
  },
  topBar: {
    backgroundColor: '#0A2A66',
    paddingTop: 18,
    paddingBottom: 18,
    paddingHorizontal: 20,
  },
  topBarTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    alignSelf: 'center',
    fontWeight: '700',
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingVertical: 24,
    marginBottom: 14,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    marginBottom: 14,
  },
  avatarFallback: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#0A2A66',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarFallbackText: {
    color: '#fff',
    fontSize: 30,
    fontWeight: '700',
  },
  nameText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 6,
  },
  emailText: {
    fontSize: 15,
    color: '#6B7280',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 16,
    marginBottom: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  editText: {
    fontSize: 15,
    color: '#0A2A66',
    fontWeight: '700',
  },
  itemRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  itemLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 6,
  },
  itemValue: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  signOutButton: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  signOutText: {
    color: '#0A4F7A',
    fontSize: 16,
    fontWeight: '700',
  },
});