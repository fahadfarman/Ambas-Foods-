import React, { createContext, PropsWithChildren, useContext, useEffect } from "react";
import { subscribeToAuthChanges, getUserProfile } from "@/services/authService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { authLoading, authResolved, authFailed } from "@/store/slices/authSlice";

const AuthContext = createContext<null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(authLoading());
    const unsubscribe = subscribeToAuthChanges(async (firebaseUser) => {
      try {
        if (!firebaseUser) {
          dispatch(authResolved(null));
          return;
        }
        const profile = await getUserProfile(firebaseUser.uid);
        dispatch(authResolved(profile));
      } catch (err) {
        dispatch(authFailed(err instanceof Error ? err.message : "Failed to load profile"));
      }
    });
    return unsubscribe;
  }, [dispatch]);

  return <AuthContext.Provider value={null}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const { profile, status, error } = useAppSelector((s) => s.auth);
  return {
    profile,
    isAdmin: profile?.role === "admin",
    isLoading: status === "loading" || status === "idle",
    isAuthenticated: status === "authenticated",
    error,
  };
}

export function useAuthContext() {
  return useContext(AuthContext);
}
