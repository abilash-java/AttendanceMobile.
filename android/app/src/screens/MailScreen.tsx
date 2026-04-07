import React, { useCallback, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types/navigation';

type Props = BottomTabScreenProps<MainTabParamList, 'Mail'>;

type GmailMessage = {
  id: string;
  threadId: string;
};

type GmailMessageDetail = {
  id: string;
  snippet: string;
  payload?: {
    headers?: Array<{ name: string; value: string }>;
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

const MailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { accessToken } = route.params;

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [emails, setEmails] = useState<GmailMessageDetail[]>([]);

  const loadEmails = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const listResponse = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=15',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const listData = await listResponse.json();
      const messages: GmailMessage[] = listData?.messages || [];

      const details = await Promise.all(
        messages.map(async item => {
          const detailResponse = await fetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${item.id}`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          );
          return detailResponse.json();
        })
      );

      setEmails(details);
    } catch (error) {
      console.log('Mail load error:', error);
      setEmails([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadEmails();
    }, [accessToken])
  );

  const getHeader = (mail: GmailMessageDetail, headerName: string) => {
    return (
      mail.payload?.headers?.find(
        h => h.name.toLowerCase() === headerName.toLowerCase()
      )?.value || ''
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadEmails(true)} />
        }
      >
        <Text style={styles.title}>Mail</Text>
        <Text style={styles.subTitle}>Your latest inbox messages</Text>

        {loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : emails.length > 0 ? (
          emails.map(mail => {
            const subject = getHeader(mail, 'Subject') || 'No Subject';
            const from = getHeader(mail, 'From') || 'Unknown Sender';

            return (
              <TouchableOpacity
                key={mail.id}
                style={styles.mailCard}
                onPress={() =>
                  navigation.getParent()?.navigate('MailDetail', {
                    accessToken,
                    messageId: mail.id,
                  })
                }
              >
                <View style={styles.mailAvatar}>
                  <Text style={styles.mailAvatarText}>
                    {from.charAt(0).toUpperCase()}
                  </Text>
                </View>

                <View style={styles.mailContent}>
                  <Text style={styles.mailSubject} numberOfLines={1}>
                    {subject}
                  </Text>
                  <Text style={styles.mailFrom} numberOfLines={1}>
                    {from}
                  </Text>
                  <Text style={styles.mailSnippet} numberOfLines={2}>
                    {mail.snippet}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No emails found</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default MailScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    padding: 18,
    paddingBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },
  subTitle: {
    fontSize: 14,
    color: COLORS.textSoft,
    marginTop: 6,
    marginBottom: 18,
  },
  loaderWrap: {
    paddingTop: 60,
    alignItems: 'center',
  },
  mailCard: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  mailAvatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.cardSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  mailAvatarText: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },
  mailContent: {
    flex: 1,
  },
  mailSubject: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  mailFrom: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  mailSnippet: {
    color: COLORS.textSoft,
    fontSize: 13,
    marginTop: 8,
    lineHeight: 18,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 18,
  },
  emptyText: {
    color: COLORS.textSoft,
    fontSize: 14,
  },
});