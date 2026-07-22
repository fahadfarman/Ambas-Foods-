import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppNotification } from "@/types/models";

interface NotificationState {
  items: AppNotification[];
  unreadCount: number;
}

const initialState: NotificationState = {
  items: [],
  unreadCount: 0,
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    setNotifications(state, action: PayloadAction<AppNotification[]>) {
      state.items = action.payload;
      state.unreadCount = action.payload.filter((n) => !n.read).length;
    },
    markRead(state, action: PayloadAction<string>) {
      const n = state.items.find((item) => item.id === action.payload);
      if (n && !n.read) {
        n.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
  },
});

export const { setNotifications, markRead } = notificationSlice.actions;
export default notificationSlice.reducer;
