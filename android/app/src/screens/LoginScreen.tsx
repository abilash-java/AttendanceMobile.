import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { saveSession } from '../utils/session';
import radcomLogoSvg from '../assets/radcomLogoSvg';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'> & {
  onLoginSuccess?: (params: RootStackParamList['MainTabs']) => void | Promise<void>;
};

GoogleSignin.configure({
  webClientId:
    '876548305796-ohhvest0417qglptmd6su0a83u2jbe7l.apps.googleusercontent.com',
  scopes: ['https://www.googleapis.com/auth/gmail.readonly'],
});

const LoginScreen: React.FC<Props> = ({ navigation, onLoginSuccess }) => {
  const handleGoogleLogin = async (): Promise<void> => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const tokens = await GoogleSignin.getTokens();

      const userName = userInfo?.data?.user?.name ?? 'Employee';
      const userEmail = userInfo?.data?.user?.email ?? '';
      const photo = userInfo?.data?.user?.photo ?? '';
      const accessToken = tokens.accessToken;

      const sessionData = {
        userName,
        userEmail,
        accessToken,
        photo,
      };

      await saveSession(sessionData);

      if (onLoginSuccess) {
        await onLoginSuccess(sessionData);
      }

      navigation.replace('MainTabs', sessionData);
    } catch (error: any) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert('Cancelled', 'Google sign in was cancelled');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        Alert.alert('Please wait', 'Sign in is already in progress');
      } else {
        Alert.alert('Error', error?.message || 'Google sign in failed');
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A2A66" />
      <View style={styles.container}>
        <View style={styles.topSection}>
          <View style={styles.logoBox}>
            <SvgXml xml={radcomLogoSvg} width={150} height={60} />
          </View>
          <Text style={styles.companyName}>Radcom Software Services</Text>
          <Text style={styles.tagline}>Attendance Management Portal</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Welcome Back</Text>
          <Text style={styles.subHeading}>
            Please sign in using your Google account to continue to your
            attendance portal.
          </Text>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Google Sign-In Required</Text>
            <Text style={styles.infoText}>
              For secure employee access, this application uses Google Sign-In
              instead of email and password login.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleGoogleLogin}
          >
            <Text style={styles.loginButtonText}>Sign in with Google</Text>
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Need support?</Text>
            <TouchableOpacity>
              <Text style={styles.contactText}> Contact Admin</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.bottomText}>Secure access for employees</Text>
      </View>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A2A66',
  },
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  topSection: {
    backgroundColor: '#0A2A66',
    paddingTop: 40,
    paddingBottom: 50,
    alignItems: 'center',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  logoBox: {
    width: 170,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 8,
  },
  logoText: { fontSize: 32, fontWeight: '700', color: '#0A2A66' },
  companyName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  tagline: {
    marginTop: 8,
    fontSize: 14,
    color: '#D9E4FF',
  },
  card: {
    marginHorizontal: 20,
    marginTop: -25,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C2B4A',
    marginBottom: 6,
  },
  subHeading: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 22,
  },
  infoBox: {
    backgroundColor: '#FAFBFD',
    borderWidth: 1,
    borderColor: '#D6DEEB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#243B6B',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  loginButton: {
    backgroundColor: '#0A2A66',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
  footerText: {
    color: '#6B7280',
    fontSize: 14,
  },
  contactText: {
    color: '#0A2A66',
    fontSize: 14,
    fontWeight: '700',
  },
  bottomText: {
    textAlign: 'center',
    marginTop: 22,
    color: '#6B7280',
    fontSize: 13,
  },
});