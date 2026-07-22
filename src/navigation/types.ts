import type { NavigatorScreenParams } from "@react-navigation/native";

export type AuthStackParamList = {
  Login: undefined;
  ForgotPassword: undefined;
};

export type EmployeeTabParamList = {
  EmployeeDashboardTab: undefined;
  EmployeeAttendanceTab: undefined;
  EmployeeLeaveTab: undefined;
  EmployeeMoreTab: undefined;
};

export type EmployeeStackParamList = {
  EmployeeTabs: NavigatorScreenParams<EmployeeTabParamList>;
  CheckIn: undefined;
  CheckOut: undefined;
  AttendanceHistory: undefined;
  ApplyLeave: undefined;
  LeaveHistory: undefined;
  AttendanceReports: undefined;
  Notifications: undefined;
  Announcements: undefined;
  HolidayCalendar: undefined;
  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
  ChangePassword: undefined;
};

export type AdminTabParamList = {
  AdminDashboardTab: undefined;
  AdminAttendanceTab: undefined;
  AdminLeaveTab: undefined;
  AdminEmployeesTab: undefined;
  AdminMoreTab: undefined;
};

export type AdminStackParamList = {
  AdminTabs: NavigatorScreenParams<AdminTabParamList>;
  EmployeeList: undefined;
  EmployeeDetail: { employeeUid: string };
  AddEmployee: undefined;
  AttendanceManagement: undefined;
  EditAttendance: { recordId?: string; employeeId?: string; date?: string };
  LeaveManagementAdmin: undefined;
  AdminReports: undefined;
  OfficeLocationSettings: undefined;
  OfficeTimingSettings: undefined;
  AttendanceRulesSettings: undefined;
  DepartmentManagement: undefined;
  HolidayManagement: undefined;
  AnnouncementManagement: undefined;
  NotificationCenter: undefined;
  ActivityLogs: undefined;
  Profile: undefined;
  Settings: undefined;
  ChangePassword: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  EmployeeApp: NavigatorScreenParams<EmployeeStackParamList>;
  AdminApp: NavigatorScreenParams<AdminStackParamList>;
};
