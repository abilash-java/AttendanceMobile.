import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { decode as atob } from 'base-64';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'MailDetail'>;

type GmailHeader = {
  name: string;
  value: string;
};

type GmailPart = {
  mimeType?: string;
  body?: {
    data?: string;
  };
  parts?: GmailPart[];
};

type GmailMessage = {
  id: string;
  snippet?: string;
  payload?: {
    headers?: GmailHeader[];
    body?: {
      data?: string;
    };
    parts?: GmailPart[];
  };
};

const COLORS = {
  bg: '#24114E',
  card: '#3B1E73',
  cardSoft: '#4A2A91',
  text: '#FFFFFF',
  textSoft: '#DDD6FE',
  textMuted: '#C4B5FD',
  primary: '#8B5CF6',
};

const decodeBase64Url = (input?: string): string => {
  if (!input) return '';

  try {
    let base64 = input.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }

    const decoded = atob(base64);

    return decodeURIComponent(
      decoded
        .split('')
        .map(char => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join('')
    );
  } catch {
    try {
      let base64 = input.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4 !== 0) {
        base64 += '=';
      }
      return atob(base64);
    } catch {
      return '';
    }
  }
};

const stripHtml = (html: string): string => {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

const getHeader = (headers: GmailHeader[] = [], name: string): string => {
  return headers.find(h => h.name.toLowerCase() === name.toLowerCase())?.value || '';
};

const findBodyFromParts = (parts?: GmailPart[]): string => {
  if (!parts || !Array.isArray(parts)) return '';

  for (const part of parts) {
    if (part.mimeType === 'text/plain' && part.body?.data) {
      return decodeBase64Url(part.body.data);
    }
  }

  for (const part of parts) {
    if (part.mimeType === 'text/html' && part.body?.data) {
      return stripHtml(decodeBase64Url(part.body.data));
    }
  }

  for (const part of parts) {
    const nested = findBodyFromParts(part.parts);
    if (nested) return nested;
  }

  return '';
};

const MailDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { accessToken, messageId } = route.params;

  const [loading, setLoading] = useState(true);
  const [mail, setMail] = useState<GmailMessage | null>(null);
  const [bodyText, setBodyText] = useState('');

  useEffect(() => {
    const loadMail = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=full`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        const data: GmailMessage = await response.json();

        if (!response.ok) {
          throw new Error((data as any)?.error?.message || 'Failed to load email');
        }

        setMail(data);

        const payload = data.payload;
        let content = '';

        if (payload?.parts?.length) {
          content = findBodyFromParts(payload.parts);
        }

        if (!content && payload?.body?.data) {
          const decoded = decodeBase64Url(payload.body.data);
          content =
            decoded.includes('<html') || decoded.includes('<div') || decoded.includes('<p')
              ? stripHtml(decoded)
              : decoded;
        }

        if (!content) {
          content = data.snippet || 'No content available';
        }

        setBodyText(content);
      } catch (error: any) {
        Alert.alert('Error', error?.message || 'Failed to load email');
      } finally {
        setLoading(false);
      }
    };

    loadMail();
  }, [accessToken, messageId]);

  const headers = mail?.payload?.headers || [];
  const subject = getHeader(headers, 'Subject') || 'No Subject';
  const from = getHeader(headers, 'From') || 'Unknown Sender';
  const to = getHeader(headers, 'To') || '';
  const date = getHeader(headers, 'Date') || '';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topRow}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mail Detail</Text>
        <View style={styles.topSpacer} />
      </View>

      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.subject}>{subject}</Text>

            <View style={styles.metaBlock}>
              <Text style={styles.metaLabel}>From</Text>
              <Text style={styles.metaValue}>{from}</Text>
            </View>

            {to ? (
              <View style={styles.metaBlock}>
                <Text style={styles.metaLabel}>To</Text>
                <Text style={styles.metaValue}>{to}</Text>
              </View>
            ) : null}

            {date ? (
              <View style={styles.metaBlock}>
                <Text style={styles.metaLabel}>Date</Text>
                <Text style={styles.metaValue}>{date}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.bodyCard}>
            <Text style={styles.bodyTitle}>Message</Text>
            <Text style={styles.bodyText}>{bodyText}</Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default MailDetailScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 10,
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
  title: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
  },
  topSpacer: {
    width: 42,
  },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    padding: 18,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
  },
  subject: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 16,
  },
  metaBlock: {
    marginBottom: 12,
  },
  metaLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginBottom: 4,
  },
  metaValue: {
    color: COLORS.textSoft,
    fontSize: 14,
    lineHeight: 20,
  },
  bodyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 18,
  },
  bodyTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
  bodyText: {
    color: COLORS.textSoft,
    fontSize: 15,
    lineHeight: 24,
  },
});