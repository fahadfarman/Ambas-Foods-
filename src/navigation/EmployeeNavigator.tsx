import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "react-native-paper";
import type { EmployeeStackParamList, EmployeeTabParamList } from "@/navigation/types";

import { DashboardScreen } from "@/screens/employee/DashboardScreen";
import { AttendanceHistoryScreen } from "@/screens/employee/AttendanceHistoryScreen";
import { LeaveHistoryScreen } from "@/screens/employee/LeaveHistoryScreen";
import { MoreScreen } from "@/screens/employee/MoreScreen";
import { CheckInScreen } from "@/screens/employee/CheckInScreen";
import { CheckOutScreen } from "@/screens/employee/CheckOutScreen";
import { ApplyLeaveScreen } from "@/screens/employee/ApplyLeaveScreen";
import { AttendanceReportsScreen } from "@/screens/employee/AttendanceReportsScreen";
import { NotificationsScreen } from "@/screens/shared/NotificationsScreen";
import { AnnouncementsScreen } from "@/screens/shared/AnnouncementsScreen";
import { HolidayCalendarScreen } from "@/screens/shared/HolidayCalendarScreen";
import { ProfileScreen } from "@/screens/employee/ProfileScreen";
import { EditProfileScreen } from "@/screens/employee/EditProfileScreen";
import { SettingsScreen } from "@/screens/shared/SettingsScreen";
import { ChangePasswordScreen } from "@/screens/shared/ChangePasswordScreen";

const Tab = createBottomTabNavigator<EmployeeTabParamList>();
const Stack = createNativeStackNavigator<EmployeeStackParamList>();

const TAB_ICON: Record<keyof EmployeeTabParamList, keyof typeof MaterialCommunityIcons.glyphMap> = {
  EmployeeDashboardTab: "view-dashboard-outline",
  EmployeeAttendanceTab: "calendar-check-outline",
  EmployeeLeaveTab: "airplane-takeoff",
  EmployeeMoreTab: "dots-horizontal-circle-outline",
};

function EmployeeTabs() {
  const theme = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: { backgroundColor: theme.colors.surface },
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons name={TAB_ICON[route.name as keyof EmployeeTabParamList]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="EmployeeDashboardTab" component={DashboardScreen} options={{ title: "Home" }} />
      <Tab.Screen name="EmployeeAttendanceTab" component={AttendanceHistoryScreen} options={{ title: "Attendance" }} />
      <Tab.Screen name="EmployeeLeaveTab" component={LeaveHistoryScreen} options={{ title: "Leave" }} />
      <Tab.Screen name="EmployeeMoreTab" component={MoreScreen} options={{ title: "More" }} />
    </Tab.Navigator>
  );
}

export function EmployeeNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="EmployeeTabs" component={EmployeeTabs} />
      <Stack.Screen name="CheckIn" component={CheckInScreen} options={{ headerShown: true, title: "Check In" }} />
      <Stack.Screen name="CheckOut" component={CheckOutScreen} options={{ headerShown: true, title: "Check Out" }} />
      <Stack.Screen
        name="AttendanceHistory"
        component={AttendanceHistoryScreen}
        options={{ headerShown: true, title: "Attendance History" }}
      />
      <Stack.Screen name="ApplyLeave" component={ApplyLeaveScreen} options={{ headerShown: true, title: "Apply Leave" }} />
      <Stack.Screen name="LeaveHistory" component={LeaveHistoryScreen} options={{ headerShown: true, title: "My Leave" }} />
      <Stack.Screen
        name="AttendanceReports"
        component={AttendanceReportsScreen}
        options={{ headerShown: true, title: "Reports" }}
      />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ headerShown: true, title: "Notifications" }} />
      <Stack.Screen name="Announcements" component={AnnouncementsScreen} options={{ headerShown: true, title: "Announcements" }} />
      <Stack.Screen
        name="HolidayCalendar"
        component={HolidayCalendarScreen}
        options={{ headerShown: true, title: "Holiday Calendar" }}
      />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: true, title: "My Profile" }} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ headerShown: true, title: "Edit Profile" }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: true, title: "Settings" }} />
      <Stack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{ headerShown: true, title: "Change Password" }}
      />
    </Stack.Navigator>
  );
}
