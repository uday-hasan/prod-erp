import { combineReducers } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage"; // defaults to localStorage
import { persistReducer } from "redux-persist";
import userReducer from "@/redux/features/user/userSlice";
const persistConfig = {
  key: "root",
  storage,
  whitelist: ["user", "token"], // only persist user
};

const rootReducer = combineReducers({
  user: userReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export default persistReducer(persistConfig, rootReducer);
