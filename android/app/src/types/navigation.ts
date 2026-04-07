export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  MainTabs: {
    userName: string;
    userEmail?: string;
    accessToken: string;
    photo?: string;
  };
  MailDetail: {
    accessToken: string;
    messageId: string;
  };
  EditProfile: {
    userName?: string;
    userEmail?: string;
    photo?: string;
  };
  LeaveRequestScreen: {
    userName?: string;
    userEmail?: string;
  };
  ManualAttendanceScreen: {
    userName?: string;
    userEmail?: string;
  };
};

export type MainTabParamList = {
  Home: {
    userName: string;
    userEmail?: string;
    accessToken: string;
    photo?: string;
  };
  History: {
    userName?: string;
    userEmail?: string;
    accessToken: string;
    photo?: string;
  };
  Mail: {
    accessToken: string;
    userName?: string;
    userEmail?: string;
    photo?: string;
  };
  AttendanceEntry: {
    userName?: string;
    userEmail?: string;
    photo?: string;
  };
  Profile: {
    userName?: string;
    userEmail?: string;
    photo?: string;
  };
};