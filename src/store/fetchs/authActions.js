import {
  authSuccess,
  checkEmailSuccess,
  forgetPasswordSuccess,
  confirmOTPSuccess,
} from "../reducers/authReducer";
import fetchBaseUrl from "./fetchBaseURL.json";

const baseUrl = fetchBaseUrl.API_BASE_URL;

export const loginFetch = (email, password, userType = "doctor") => (dispatch) => {
  const endpoint = userType === "patient" ? "/api/auth/patient/login" : "/api/auth/login";
  return fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return response.json();
    })
    .then((data) => {
      localStorage.setItem("userType", userType);
      dispatch(authSuccess(data));
    });
};

export const registerFetch =
  (email, name, surname, hospital, password, userType = "doctor", ...additionalFields) => (dispatch) => {
    const endpoint = userType === "patient" ? "/api/auth/patient/register" : "/api/auth/register";
    let body;

    if (userType === "patient") {
      const [fatherName, phoneNumber, birthDate, gender, address] = additionalFields;
      body = { email, name, surname, fatherName, phoneNumber, birthDate, gender, address, password };
    } else {
      // For doctor registration
      const [specialization, phoneNumber] = additionalFields;
      body = { email, name, surname, hospital, password, specialization, phoneNumber };
    }

    return fetch(`${baseUrl}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await response.text());
        }
        return response.json();
      })
      .then((data) => {
        localStorage.setItem("userType", userType);
        dispatch(authSuccess(data));
      });
  };

export const sendOtpFetch = (email, userType = "doctor") => (dispatch) => {
  const endpoint = userType === "patient" ? "/api/auth/patient/send-otp" : "/api/auth/send-otp";
  return fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return response.json();
    })
    .then((data) => {
      dispatch(checkEmailSuccess(data));
    });
};

export const resendOtpFetch = (email, userType = "doctor") => (dispatch) => {
  const endpoint = userType === "patient" ? "/api/auth/patient/resend-otp" : "/api/auth/resend-otp";
  return fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return response.json();
    })
    .then((data) => {
      dispatch(checkEmailSuccess(data));
    });
};

export const forgetPasswordFetch = (email) => (dispatch) => {
  return fetch(`${baseUrl}/api/auth/forget-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return response.text();
    })
    .then((data) => {
      dispatch(forgetPasswordSuccess(data));
    });
};

export const sendForgotPasswordOtpFetch = (email, userType = "doctor") => (dispatch) => {
  const endpoint = userType === "patient" ? "/api/auth/patient/forgot-password-otp" : "/api/auth/forgot-password-otp";
  return fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return response.json();
    })
    .then((data) => {
      localStorage.setItem("resetEmail", email);
      dispatch(checkEmailSuccess(data));
    });
};

export const resetPasswordFetch = (email, verificationCode, newPassword, userType = "doctor") => (dispatch) => {
  const endpoint = userType === "patient" ? "/api/auth/patient/reset-password" : "/api/auth/reset-password";
  return fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, verificationCode, newPassword }),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return response.text();
    })
    .then((data) => {
      localStorage.removeItem("resetEmail");
      dispatch(forgetPasswordSuccess(data));
    });
};

export const confirmOTPFetch = (email, verificationCode, userType = "doctor") => (dispatch) => {
  const endpoint = userType === "patient" ? "/api/auth/patient/verify-otp" : "/api/auth/verify-otp";
  return fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, verificationCode }),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return response.text();
    })
    .then((data) => {
      // Set userType in localStorage for patient authentication
      if (userType === "patient") {
        localStorage.setItem("userType", userType);
      }
      dispatch(confirmOTPSuccess(data));
    });
};

export const refreshTokenFetch = () => (dispatch) => {
  const refreshToken = localStorage.getItem("refreshToken");
  return fetch(`${baseUrl}/api/auth/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refreshToken }),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return response.json();
    })
    .then((data) => {
      dispatch(authSuccess(data));
      return data;
    })
    .catch((error) => {
      logoutUser();
    });
};

export const logoutFetch = () => (dispatch) => {
  let accessToken = localStorage.getItem("accessToken");

  return fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  })
    .then(async (response) => {
      if (!response.ok) {
        const errorData = await response.text();
        console.error("Logout error:", response.status, errorData);
        throw new Error(errorData);
      }
      dispatch(logoutUser());
    })
    .catch((error) => {
      console.error("Logout failed:", error.message);
      // Even if logout fails on server, clear local storage
      dispatch(logoutUser());
    });
};

export const logoutUser = () => (dispatch) => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("profileImgUrl");
  localStorage.removeItem("fullName");
  localStorage.removeItem("email");
  localStorage.removeItem("userType");
  window.location.reload();
};
