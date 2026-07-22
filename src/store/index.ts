import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/store/slices/authSlice";
import attendanceReducer from "@/store/slices/attendanceSlice";
import leaveReducer from "@/store/slices/leaveSlice";
import employeeReducer from "@/store/slices/employeeSlice";
import themeReducer from "@/store/slices/themeSlice";
import notificationReducer from "@/store/slices/notificationSlice";
import directoryReducer from "@/store/slices/directorySlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    attendance: attendanceReducer,
    leave: leaveReducer,
    employee: employeeReducer,
    theme: themeReducer,
    notification: notificationReducer,
    directory: directoryReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
