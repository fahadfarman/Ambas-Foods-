import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "react-native-paper";
import type { AdminStackParamList, AdminTabParamList } from "@/navigation/types";

import { AdminDashboardScreen } from "@/screens/admin/AdminDashboardScreen";
import { EmployeeListScreen } from "@/screens/admin/EmployeeListScreen";
import { EmployeeDetailScreen } from "@/screens/admin/EmployeeDetailScreen";
import { AddEmployeeScreen } from "@/screens/admin/AddEmployeeScreen";
import { AttendanceManagementScreen } from "@/screens/admin/AttendanceManagementScreen";
import { EditAttendanceScreen } from "@/screens/admin/EditAttendanceScreen";
import { LeaveManagementAdminScreen } from "@/screens/admin/LeaveManagementAdminScreen";
import { AdminReportsScreen } from "@/screens/admin/AdminReportsScreen";
import { OfficeLocationSettingsScreen } from "@/screens/admin/OfficeLocationSettingsScreen";
import { OfficeTimingSettingsScreen } from "@/screens/admin/OfficeTimingSettingsScreen";
import { AttendanceRulesSettingsScreen } from "@/screens/admin/AttendanceRulesSettingsScreen";
import { DepartmentManagementScreen } from "@/screens/admin/DepartmentManagementScreen";
import { HolidayManagementScreen } from "@/screens/admin/HolidayManagementScreen";
import { AnnouncementManagementScreen } from "@/screens/admin/AnnouncementManagementScreen";
import { NotificationCenterScreen } from "@/screens/admin/NotificationCenterScreen";
import { ActivityLogsScreen } from "@/screens/admin/ActivityLogsScreen";
import { AdminMoreScreen } from "@/screens/admin/AdminMoreScreen";
import { ProfileScreen } from "@/screens/employee/ProfileScreen";
import { SettingsScreen } from "@/screens/shared/SettingsScreen";
import { ChangePasswordScreen } from "@/screens/shared/ChangePasswordScreen";

const Tab = createBottomTabNavigator<AdminTabParamList>();
const Stack = createNativeStackNavigator<AdminStackParamList>();

const TAB_ICON: Record<keyof AdminTabParamList, keyof typeof MaterialCommunityIcons.glyphMap> = {
  AdminDashboardTab: "view-dashboard-outline",
  AdminAttendanceTab: "calendar-check-outline",
  AdminLeaveTab: "airplane-takeoff",
  AdminEmployeesTab: "account-group-outline",
  AdminMoreTab: "dots-horizontal-circle-outline",
};

function AdminTabs() {
  const theme = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: { backgroundColor: theme.colors.surface },
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons name={TAB_ICON[route.name as keyof AdminTabParamList]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="AdminDashboardTab" component={AdminDashboardScreen} options={{ title: "Dashboard" }} />
      <Tab.Screen name="AdminAttendanceTab" component={AttendanceManagementScreen} options={{ title: "Attendance" }} />
      <Tab.Screen name="AdminEmployeesTab" component={EmployeeListScreen} options={{ title: "Employees" }} />
      <Tab.Screen name="AdminLeaveTab" component={LeaveManagementAdminScreen} options={{ title: "Leave" }} />
      <Tab.Screen name="AdminMoreTab" component={AdminMoreScreen} options={{ title: "More" }} />
    </Tab.Navigator>
  );
}

export function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminTabs" component={AdminTabs} />
      <Stack.Screen name="EmployeeList" component={EmployeeListScreen} options={{ headerShown: true, title: "Employees" }} />
      <Stack.Screen
        name="EmployeeDetail"
        component={EmployeeDetailScreen}
        options={{ headerShown: true, title: "Employee Profile" }}
      />
      <Stack.Screen name="AddEmployee" component={AddEmployeeScreen} options={{ headerShown: true, title: "Add Employee" }} />
      <Stack.Screen
        name="AttendanceManagement"
        component={AttendanceManagementScreen}
        options={{ headerShown: true, title: "Attendance" }}
      />
      <Stack.Screen
        name="EditAttendance"
        component={EditAttendanceScreen}
        options={{ headerShown: true, title: "Correct Attendance" }}
      />
      <Stack.Screen
        name="LeaveManagementAdmin"
        component={LeaveManagementAdminScreen}
        options={{ headerShown: true, title: "Leave Requests" }}
      />
      <Stack.Screen name="AdminReports" component={AdminReportsScreen} options={{ headerShown: true, title: "Reports" }} />
      <Stack.Screen
        name="OfficeLocationSettings"
        component={OfficeLocationSettingsScreen}
        options={{ headerShown: true, title: "Office Location" }}
      />
      <Stack.Screen
        name="OfficeTimingSettings"
        component={OfficeTimingSettingsScreen}
        options={{ headerShown: true, title: "Office Timing" }}
      />
      <Stack.Screen
        name="AttendanceRulesSettings"
        component={AttendanceRulesSettingsScreen}
        options={{ headerShown: true, title: "Attendance Rules" }}
      />
      <Stack.Screen
        name="DepartmentManagement"
        component={DepartmentManagementScreen}
        options={{ headerShown: true, title: "Departments" }}
      />
      <Stack.Screen
        name="HolidayManagement"
        component={HolidayManagementScreen}
        options={{ headerShown: true, title: "Holidays" }}
      />
      <Stack.Screen
        name="AnnouncementManagement"
        component={AnnouncementManagementScreen}
        options={{ headerShown: true, title: "Announcements" }}
      />
      <Stack.Screen
        name="NotificationCenter"
        component={NotificationCenterScreen}
        options={{ headerShown: true, title: "Notification Center" }}
      />
      <Stack.Screen name="ActivityLogs" component={ActivityLogsScreen} options={{ headerShown: true, title: "Activity Logs" }} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: true, title: "My Profile" }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: true, title: "Settings" }} />
      <Stack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{ headerShown: true, title: "Change Password" }}
      />
    </Stack.Navigator>
  );
}
