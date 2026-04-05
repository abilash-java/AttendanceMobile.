export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Home: {
    userName: string;
    userEmail?: string;
    accessToken: string;
  };
  AttendanceEntry: {
    userName?: string;
    userEmail?: string;
  };
  Mail: {
    accessToken: string;
    userName?: string;
    userEmail?: string;
  };
  MailDetail: {
    accessToken: string;
    messageId: string;
  };
};