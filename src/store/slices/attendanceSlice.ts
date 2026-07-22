import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AttendanceRecord } from "@/types/models";

interface AttendanceState {
  today: AttendanceRecord | null;
  history: AttendanceRecord[];
  companyToday: AttendanceRecord[];
  loading: boolean;
  error: string | null;
}

const initialState: AttendanceState = {
  today: null,
  history: [],
  companyToday: [],
  loading: false,
  error: null,
};

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    setToday(state, action: PayloadAction<AttendanceRecord | null>) {
      state.today = action.payload;
    },
    setHistory(state, action: PayloadAction<AttendanceRecord[]>) {
      state.history = action.payload;
    },
    setCompanyToday(state, action: PayloadAction<AttendanceRecord[]>) {
      state.companyToday = action.payload;
    },
  },
});

export const { setLoading, setError, setToday, setHistory, setCompanyToday } = attendanceSlice.actions;
export default attendanceSlice.reducer;
