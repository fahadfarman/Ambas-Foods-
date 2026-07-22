import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { UserProfile } from "@/types/models";

interface EmployeeState {
  list: UserProfile[];
  loading: boolean;
  searchQuery: string;
}

const initialState: EmployeeState = {
  list: [],
  loading: false,
  searchQuery: "",
};

const employeeSlice = createSlice({
  name: "employee",
  initialState,
  reducers: {
    setEmployeeLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setEmployees(state, action: PayloadAction<UserProfile[]>) {
      state.list = action.payload;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    upsertEmployee(state, action: PayloadAction<UserProfile>) {
      const idx = state.list.findIndex((e) => e.id === action.payload.id);
      if (idx >= 0) state.list[idx] = action.payload;
      else state.list.push(action.payload);
    },
  },
});

export const { setEmployeeLoading, setEmployees, setSearchQuery, upsertEmployee } = employeeSlice.actions;
export default employeeSlice.reducer;
