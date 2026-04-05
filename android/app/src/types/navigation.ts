export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Home: {
    userName: string;
    userEmail?: string;
  };
  AttendanceEntry: {
    userName?: string;
    userEmail?: string;
  };
};