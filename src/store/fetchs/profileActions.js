import {
  fetchProfileRequest,
  fetchProfileSuccess,
  fetchProfileFailure,
  updateProfileRequest,
  updateProfileSuccess,
  updateProfileFailure,
  changePasswordSuccess,
  changePasswordFailure,
  changePasswordRequest,
} from "../reducers/profileReducer";
import fetchWithAuth from "./fetchWithAuth";
import fetchBaseUrl from "./fetchBaseURL.json";

const baseUrl = fetchBaseUrl.API_BASE_URL;

export const fetchProfileData = () => async (dispatch) => {
  dispatch(fetchProfileRequest());
  try {
    const response = await fetchWithAuth(
      `${baseUrl}/api/Profile/get-profile-data`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    const data = await response.json();
    if (response.ok) {
      // Keep localStorage avatar in sync on login/refresh with a safe fallback
      const userFullName = (data && (data.fullName || data.name)) || localStorage.getItem("fullName") || "User";
      const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(userFullName)}&background=426CFF&color=fff&size=120`;
      const serverImg = data && typeof data.profileImageUrl === "string" ? data.profileImageUrl.trim() : "";
      const avatarToStore = serverImg !== "" ? serverImg : fallbackAvatar;
      localStorage.setItem("profileImgUrl", avatarToStore);
      dispatch(fetchProfileSuccess(data));
    } else {
      dispatch(fetchProfileFailure(data.message));
    }
  } catch (error) {
    dispatch(fetchProfileFailure(error.message));
  }
};

export const updateProfileData = (profileData) => async (dispatch) => {
  console.log("=== FRONTEND: updateProfileData called ===");
  console.log("Profile data to send:", profileData);
  
  dispatch(updateProfileRequest());
  try {
    console.log("=== FRONTEND: Making PUT request to /api/Profile/update-profile-data ===");
    
    const response = await fetchWithAuth(
      `${baseUrl}/api/Profile/update-profile-data`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profileData),
      }
    );
    
    console.log("=== FRONTEND: Response received ===");
    console.log("Response status:", response.status);
    console.log("Response ok:", response.ok);
    
    const data = await response.json();
    console.log("=== FRONTEND: Response data ===", data);
    
    if (response.ok) {
      // Prefer server-confirmed image URL; fall back to provided payload if valid
      const serverImg = data && typeof data.profileImageUrl === "string" ? data.profileImageUrl : "";
      const payloadImg = profileData && typeof profileData.profilePictureImageUrl === "string" ? profileData.profilePictureImageUrl : "";
      const newImg = serverImg && serverImg.trim() !== "" ? serverImg : (payloadImg && payloadImg.trim() !== "" ? payloadImg : "");
      if (newImg) {
        localStorage.setItem("profileImgUrl", newImg);
      }
      dispatch(updateProfileSuccess(data));
      console.log("=== FRONTEND: Profile update successful ===");
    } else {
      console.log("=== FRONTEND: Profile update failed ===", data.message);
      dispatch(updateProfileFailure(data.message));
    }
  } catch (error) {
    console.log("=== FRONTEND: Profile update error ===", error);
    dispatch(updateProfileFailure(error.message));
  }
};

export const changePassword =
  (currentPassword, newPassword) => async (dispatch) => {
    dispatch(changePasswordRequest());
    try {
      const response = await fetchWithAuth(
        `${baseUrl}/api/Profile/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ currentPassword, newPassword }),
        }
      );
      const data = await response.text();
      if (response.ok) {
        dispatch(changePasswordSuccess());
      } else {
        dispatch(changePasswordFailure(data.message));
      }
    } catch (error) {
      dispatch(changePasswordFailure(error.message));
    }
  };
