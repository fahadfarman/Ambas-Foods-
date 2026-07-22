import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Announcement, Department, Designation, Holiday } from "@/types/models";

interface DirectoryState {
  departments: Department[];
  designations: Designation[];
  holidays: Holiday[];
  announcements: Announcement[];
}

const initialState: DirectoryState = {
  departments: [],
  designations: [],
  holidays: [],
  announcements: [],
};

const directorySlice = createSlice({
  name: "directory",
  initialState,
  reducers: {
    setDepartments(state, action: PayloadAction<Department[]>) {
      state.departments = action.payload;
    },
    setDesignations(state, action: PayloadAction<Designation[]>) {
      state.designations = action.payload;
    },
    setHolidays(state, action: PayloadAction<Holiday[]>) {
      state.holidays = action.payload;
    },
    setAnnouncements(state, action: PayloadAction<Announcement[]>) {
      state.announcements = action.payload;
    },
  },
});

export const { setDepartments, setDesignations, setHolidays, setAnnouncements } = directorySlice.actions;
export default directorySlice.reducer;
