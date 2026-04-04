import React, { useEffect, useRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import radcomLogoSvg from '../assets/radcomLogoSvg';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const swipeHintTranslate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 70,
        useNativeDriver: true,
      }),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 900,
        delay: 250,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(swipeHintTranslate, {
          toValue: -10,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(swipeHintTranslate, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [logoOpacity, logoScale, textOpacity, swipeHintTranslate]);

  const goToLogin = (): void => {
    navigation.replace('Login');
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 15;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy < -60) {
          goToLogin();
        }
      },
    })
  ).current;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container} {...panResponder.panHandlers}>
        <Animated.View
          style={[
            styles.logoWrapper,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <SvgXml xml={radcomLogoSvg} width={220} height={92} />
        </Animated.View>

        <Animated.View style={{ opacity: textOpacity }}>
          <Text style={styles.companyName}>Radcom Software Services</Text>
          <Text style={styles.tagline}>Attendance Management Portal</Text>
        </Animated.View>

        <View style={styles.bottomSection}>
          <Animated.View
            style={{
              transform: [{ translateY: swipeHintTranslate }],
            }}
          >
            <Text style={styles.arrow}>⌃</Text>
          </Animated.View>
          <Text style={styles.swipeText}>Swipe up to continue</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A2A66',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoWrapper: {
    marginBottom: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  companyName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 15,
    color: '#D9E4FF',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  bottomSection: {
    position: 'absolute',
    bottom: 48,
    alignItems: 'center',
  },
  arrow: {
    fontSize: 28,
    color: '#FFFFFF',
    marginBottom: 6,
  },
  swipeText: {
    fontSize: 15,
    color: '#D9E4FF',
    fontWeight: '600',
  },
});