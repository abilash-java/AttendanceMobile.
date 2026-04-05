import React, { useEffect, useState } from 'react';
import {
    SafeAreaView,
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    Alert,
    TouchableOpacity,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainTabParamList, RootStackParamList } from '../types/navigation';

type Props = CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, 'Mail'>,
    NativeStackScreenProps<RootStackParamList>
>;

type GmailMessageItem = {
    id: string;
    threadId: string;
};

type GmailHeader = {
    name: string;
    value: string;
};

type GmailMessageDetail = {
    id: string;
    snippet: string;
    payload?: {
        headers?: GmailHeader[];
    };
};

type MailItem = {
    id: string;
    subject: string;
    from: string;
    snippet: string;
};

const MailScreen: React.FC<Props> = ({ route, navigation }) => {
    const { accessToken } = route.params;
    const [emails, setEmails] = useState<MailItem[]>([]);
    const [loading, setLoading] = useState(true);

    const getHeaderValue = (
        headers: GmailHeader[] | undefined,
        headerName: string
    ): string => {
        const header = headers?.find(
            item => item.name.toLowerCase() === headerName.toLowerCase()
        );
        return header?.value || '';
    };

    const fetchInboxEmails = async (): Promise<void> => {
        try {
            setLoading(true);

            const listResponse = await fetch(
                'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10',
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );

            const listData = await listResponse.json();

            if (!listResponse.ok) {
                throw new Error(listData.error?.message || 'Failed to fetch inbox');
            }

            const messages: GmailMessageItem[] = listData.messages || [];

            const details = await Promise.all(
                messages.map(async message => {
                    const detailResponse = await fetch(
                        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${message.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`,
                        {
                            headers: {
                                Authorization: `Bearer ${accessToken}`,
                            },
                        }
                    );

                    const detailData: GmailMessageDetail = await detailResponse.json();

                    return {
                        id: detailData.id,
                        subject: getHeaderValue(detailData.payload?.headers, 'Subject'),
                        from: getHeaderValue(detailData.payload?.headers, 'From'),
                        snippet: detailData.snippet || '',
                    };
                })
            );

            setEmails(details);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to load emails');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInboxEmails();
    }, []);

    const renderItem = ({ item }: { item: MailItem }) => (
        <TouchableOpacity
            style={styles.mailCard}
            onPress={() =>
                navigation.navigate('MailDetail', {
                    accessToken,
                    messageId: item.id,
                })
            }
        >
            <Text style={styles.subject}>{item.subject || '(No Subject)'}</Text>
            <Text style={styles.from}>{item.from}</Text>
            <Text style={styles.snippet}>{item.snippet}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <Text style={styles.title}>Inbox</Text>
                <TouchableOpacity onPress={fetchInboxEmails}>
                    <Text style={styles.refreshText}>Refresh</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.loaderWrap}>
                    <ActivityIndicator size="large" color="#0A2A66" />
                </View>
            ) : (
                <FlatList
                    data={emails}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </SafeAreaView>
    );
};

export default MailScreen;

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
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1C2B4A',
    },
    refreshText: {
        color: '#0A2A66',
        fontWeight: '600',
    },
    loaderWrap: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
    },
    mailCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
    },
    subject: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1C2B4A',
        marginBottom: 6,
    },
    from: {
        fontSize: 13,
        color: '#4B5563',
        marginBottom: 8,
    },
    snippet: {
        fontSize: 14,
        color: '#6B7280',
        lineHeight: 20,
    },
});