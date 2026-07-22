import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { UserProfile } from "@/types/models";

interface AuthState {
  profile: UserProfile | null;
  status: "idle" | "loading" | "authenticated" | "unauthenticated";
  error: string | null;
}

const initialState: AuthState = {
  profile: null,
  status: "idle",
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    authLoading(state) {
      state.status = "loading";
      state.error = null;
    },
    authResolved(state, action: PayloadAction<UserProfile | null>) {
      state.profile = action.payload;
      state.status = action.payload ? "authenticated" : "unauthenticated";
      state.error = null;
    },
    authFailed(state, action: PayloadAction<string>) {
      state.status = "unauthenticated";
      state.error = action.payload;
    },
    profileUpdated(state, action: PayloadAction<Partial<UserProfile>>) {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },
  },
});

export const { authLoading, authResolved, authFailed, profileUpdated } = authSlice.actions;
export default authSlice.reducer;
