import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { LeaveRequest } from "@/types/models";

interface LeaveState {
  myRequests: LeaveRequest[];
  allRequests: LeaveRequest[];
  loading: boolean;
}

const initialState: LeaveState = {
  myRequests: [],
  allRequests: [],
  loading: false,
};

const leaveSlice = createSlice({
  name: "leave",
  initialState,
  reducers: {
    setLeaveLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setMyLeaveRequests(state, action: PayloadAction<LeaveRequest[]>) {
      state.myRequests = action.payload;
    },
    setAllLeaveRequests(state, action: PayloadAction<LeaveRequest[]>) {
      state.allRequests = action.payload;
    },
    upsertLeaveRequest(state, action: PayloadAction<LeaveRequest>) {
      const list = state.allRequests;
      const idx = list.findIndex((r) => r.id === action.payload.id);
      if (idx >= 0) list[idx] = action.payload;
      else list.unshift(action.payload);
    },
  },
});

export const { setLeaveLoading, setMyLeaveRequests, setAllLeaveRequests, upsertLeaveRequest } =
  leaveSlice.actions;
export default leaveSlice.reducer;
