import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { decode as atob } from 'base-64';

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
  snippet: string;
  payload?: {
    headers?: GmailHeader[];
    body?: {
      data?: string;
    };
    parts?: GmailPart[];
  };
};

const MailDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { accessToken, messageId } = route.params;

  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('');
  const [from, setFrom] = useState('');
  const [date, setDate] = useState('');
  const [bodyText, setBodyText] = useState('');

  const getHeaderValue = (
    headers: GmailHeader[] | undefined,
    headerName: string
  ): string => {
    const header = headers?.find(
      item => item.name.toLowerCase() === headerName.toLowerCase()
    );
    return header?.value || '';
  };

  const decodeBase64Url = (value?: string): string => {
    if (!value) {
      return '';
    }
  
    try {
      const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized.padEnd(
        normalized.length + ((4 - (normalized.length % 4)) % 4),
        '='
      );
  
      return atob(padded);
    } catch (error) {
      console.log('Base64 decode error:', error);
      return '';
    }
  };

  const extractBodyFromParts = (parts?: GmailPart[]): string => {
    if (!parts || parts.length === 0) {
      return '';
    }

    for (const part of parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return decodeBase64Url(part.body.data);
      }
    }

    for (const part of parts) {
      if (part.mimeType === 'text/html' && part.body?.data) {
        return decodeBase64Url(part.body.data)
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      }
    }

    for (const part of parts) {
      const nested = extractBodyFromParts(part.parts);
      if (nested) {
        return nested;
      }
    }

    return '';
  };

  const fetchMessageDetail = async (): Promise<void> => {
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

      const data: GmailMessage | any = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to load email');
      }

      const headers = data.payload?.headers;
      const directBody = decodeBase64Url(data.payload?.body?.data);
      const partsBody = extractBodyFromParts(data.payload?.parts);
      const finalBody = directBody || partsBody || data.snippet || '';

      setSubject(getHeaderValue(headers, 'Subject') || '(No Subject)');
      setFrom(getHeaderValue(headers, 'From'));
      setDate(getHeaderValue(headers, 'Date'));
      setBodyText(finalBody);
    } catch (error: any) {
      console.log('Mail detail error:', error);
      Alert.alert('Error', error.message || 'Failed to read email');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessageDetail();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mail Detail</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#0A2A66" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.card}>
            <Text style={styles.subject}>{subject}</Text>
            <Text style={styles.metaLabel}>From</Text>
            <Text style={styles.metaValue}>{from || '-'}</Text>

            <Text style={styles.metaLabel}>Date</Text>
            <Text style={styles.metaValue}>{date || '-'}</Text>

            <Text style={styles.metaLabel}>Message</Text>
            <Text style={styles.bodyText}>{bodyText || 'No message content'}</Text>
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
    backgroundColor: '#F4F7FB',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backText: {
    color: '#0A2A66',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C2B4A',
  },
  loaderWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
  },
  subject: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C2B4A',
    marginBottom: 16,
  },
  metaLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    marginTop: 10,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 20,
  },
  bodyText: {
    fontSize: 15,
    color: '#111827',
    lineHeight: 24,
    marginTop: 8,
  },
});