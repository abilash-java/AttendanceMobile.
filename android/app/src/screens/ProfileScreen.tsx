import React, { useCallback, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect, CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Path } from 'react-native-svg';
import { MainTabParamList, RootStackParamList } from '../types/navigation';
import api from '../services/api';
import { clearSession } from '../utils/session';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

type ProfileData = {
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  billing_address?: string;
  mailing_address?: string;
};

const COLORS = {
  bg: '#24114E',
  card: '#3B1E73',
  cardSoft: '#4A2A91',
  primary: '#8B5CF6',
  text: '#FFFFFF',
  textSoft: '#DDD6FE',
  textMuted: '#C4B5FD',
};

const PowerIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3V11"
      stroke="#FFFFFF"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <Path
      d="M7.8 5.8A8 8 0 1 0 16.2 5.8"
      stroke="#FFFFFF"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </Svg>
);

const ProfileScreen: React.FC<Props> = ({ route, navigation }) => {
  const { userName, userEmail, photo } = route.params || {};
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);

  const loadProfile = async () => {
    if (!userEmail) return;

    try {
      setLoading(true);

      const response = await api.get('/profile', {
        params: { email: userEmail },
      });

      if (response.data?.success) {
        setProfile(response.data.data || {});
      } else {
        setProfile({});
      }
    } catch (error) {
      console.log('Profile load error:', error);
      setProfile({});
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [userEmail])
  );

  const handleSignOut = async () => {
    try {
      await clearSession();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Splash' }],
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to sign out');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <>
            <View style={styles.topRightRow}>
              <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
                <PowerIcon />
              </TouchableOpacity>
            </View>

            <View style={styles.headerCard}>
              {photo ? (
                <Image source={{ uri: photo }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarText}>
                    {userName ? userName.charAt(0).toUpperCase() : 'U'}
                  </Text>
                </View>
              )}

              <Text style={styles.userName}>{userName || 'User'}</Text>
              <Text style={styles.userRole}>{userEmail || 'No email'}</Text>
            </View>

            <View style={styles.infoCard}>
              <View style={styles.infoHeader}>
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

              <View style={styles.row}>
                <Text style={styles.label}>First Name</Text>
                <Text style={styles.value}>{profile?.first_name || '-'}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Last Name</Text>
                <Text style={styles.value}>{profile?.last_name || '-'}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Phone</Text>
                <Text style={styles.value}>{profile?.phone_number || '-'}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Billing Address</Text>
                <Text style={styles.value}>{profile?.billing_address || '-'}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Mailing Address</Text>
                <Text style={styles.value}>{profile?.mailing_address || '-'}</Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    padding: 18,
    paddingBottom: 30,
  },
  loaderWrap: {
    paddingTop: 80,
    alignItems: 'center',
  },
  topRightRow: {
    alignItems: 'flex-end',
    marginBottom: 10,
  },
  signOutButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCard: {
    backgroundColor: COLORS.cardSoft,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginBottom: 14,
  },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarText: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '800',
  },
  userName: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '800',
  },
  userRole: {
    color: COLORS.textSoft,
    fontSize: 13,
    marginTop: 6,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 18,
  },
  infoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    alignItems: 'center',
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
  },
  editText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  row: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#5B3C95',
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
});