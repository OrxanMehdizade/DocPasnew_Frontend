import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  email: null,
  checkEmailMessage: null,
  fullName: null,
  userExist: false,
  accessToken: null,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    authSuccess: (state, action) => {
      localStorage.setItem("accessToken", action.payload.accessToken);
      localStorage.setItem("refreshToken", action.payload.refreshToken);
      if (action.payload.email) {
        localStorage.setItem("email", action.payload.email);
      }
      if (action.payload.fullName) {
        localStorage.setItem("fullName", action.payload.fullName);
      }
      // Initialize avatar URL: prefer backend image; otherwise, generate UI avatar from full name
      const incomingImg = action.payload.profileImgUrl;
      const userFullName = action.payload.fullName || localStorage.getItem("fullName") || "User";
      const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(userFullName)}&background=426CFF&color=fff&size=120`;
      const avatarToStore = (typeof incomingImg === "string" && incomingImg.trim() !== "") ? incomingImg : fallbackAvatar;
      console.log("authSuccess Debug - incomingImg:", incomingImg);
      console.log("authSuccess Debug - userFullName:", userFullName);
      console.log("authSuccess Debug - fallbackAvatar:", fallbackAvatar);
      console.log("authSuccess Debug - avatarToStore:", avatarToStore);
      localStorage.setItem("profileImgUrl", avatarToStore);

      return {
        ...state,
        accessToken: action.payload.accessToken,
        error: null,
      };
    },
    authFailure: (state, action) => {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("email");
      localStorage.removeItem("fullName");
      localStorage.removeItem("profileImgUrl");

      return {
        ...state,
        accessToken: null,
        error: action.payload,
      };
    },
    confirmOTPSuccess: (state, action) => {
      return {
        ...state,
        emailConfirmed: true,
        error: null,
      };
    },
    confirmOTPFailure: (state, action) => {
      return {
        ...state,
        emailConfirmed: false,
        error: action.payload,
      };
    },
    checkEmailSuccess: (state, action) => {
      return {
        ...state,
        checkEmailMessage: action.payload.message,
        email: action.payload.email,
        userExist: false,
        error: null,
      };
    },
    checkEmailFailure: (state, action) => {
      return {
        ...state,
        checkEmailMessage: null,
        email: null,
        userExist: true,
        error: action.payload,
      };
    },
    forgetPasswordSuccess: (state, action) => {
      return {
        ...state,
        passwordSended: true,
        error: null,
      };
    },
    forgetPasswordFailure: (state, action) => {
      return {
        ...state,
        passwordSended: false,
        error: action.payload,
      };
    },
  },
});

export const {
  authSuccess,
  authFailure,
  confirmOTPSuccess,
  confirmOTPFailure,
  checkEmailSuccess,
  checkEmailFailure,
  forgetPasswordSuccess,
  forgetPasswordFailure,
} = authSlice.actions;

export default authSlice.reducer;
