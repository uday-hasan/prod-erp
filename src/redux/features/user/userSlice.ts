import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { PermissionRole, User } from "./userTypes";

interface UserState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  roles: PermissionRole[];
}

const initialState: UserState = {
  user: null,
  token: null,
  isLoading: false,
  error: null as string | null,
  roles: [],
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.roles = action.payload.roles;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearUser: (state) => {
      state.user = null;
      state.token = null;
      state.isLoading = false;
      state.error = null;
      state.roles = [];
    },
  },
});

export const { setUser, clearUser, setError, setLoading } = userSlice.actions;
export default userSlice.reducer;
