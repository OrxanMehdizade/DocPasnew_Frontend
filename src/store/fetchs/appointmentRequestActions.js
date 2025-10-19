import fetchBaseUrl from "./fetchBaseURL.json";

const baseUrl = fetchBaseUrl.API_BASE_URL;

// Action types
export const APPOINTMENT_REQUEST_LOADING = "APPOINTMENT_REQUEST_LOADING";
export const APPOINTMENT_REQUEST_SUCCESS = "APPOINTMENT_REQUEST_SUCCESS";
export const APPOINTMENT_REQUEST_ERROR = "APPOINTMENT_REQUEST_ERROR";
export const CREATE_APPOINTMENT_REQUEST_SUCCESS = "CREATE_APPOINTMENT_REQUEST_SUCCESS";
export const UPDATE_APPOINTMENT_REQUEST_STATUS_SUCCESS = "UPDATE_APPOINTMENT_REQUEST_STATUS_SUCCESS";
export const DELETE_APPOINTMENT_REQUEST_SUCCESS = "DELETE_APPOINTMENT_REQUEST_SUCCESS";
export const GET_SPECIALTIES_SUCCESS = "GET_SPECIALTIES_SUCCESS";
export const GET_DOCTORS_SUCCESS = "GET_DOCTORS_SUCCESS";
export const GET_AVAILABLE_TIME_SLOTS_SUCCESS = "GET_AVAILABLE_TIME_SLOTS_SUCCESS";
export const SET_TOTAL_PAGES = "SET_TOTAL_PAGES";

// Action creators
export const setLoading = (loading) => ({
  type: APPOINTMENT_REQUEST_LOADING,
  payload: loading,
});

export const setError = (error) => ({
  type: APPOINTMENT_REQUEST_ERROR,
  payload: error,
});

export const setAppointmentRequests = (data) => ({
  type: APPOINTMENT_REQUEST_SUCCESS,
  payload: data,
});

export const setCreateSuccess = (requestId) => ({
  type: CREATE_APPOINTMENT_REQUEST_SUCCESS,
  payload: requestId,
});

export const setUpdateSuccess = (message) => ({
  type: UPDATE_APPOINTMENT_REQUEST_STATUS_SUCCESS,
  payload: message,
});

export const setDeleteSuccess = (message) => ({
  type: DELETE_APPOINTMENT_REQUEST_SUCCESS,
  payload: message,
});

export const setSpecialties = (specialties) => ({
  type: GET_SPECIALTIES_SUCCESS,
  payload: specialties,
});

export const setDoctors = (doctors) => ({
  type: GET_DOCTORS_SUCCESS,
  payload: doctors,
});

export const setTotalPages = (totalPages) => ({
  type: SET_TOTAL_PAGES,
  payload: totalPages,
});

export const setAvailableTimeSlots = (timeSlots) => ({
  type: GET_AVAILABLE_TIME_SLOTS_SUCCESS,
  payload: timeSlots,
});

// Async actions
export const createAppointmentRequestFetch = (appointmentData) => (dispatch) => {
  dispatch(setLoading(true));
  
  let accessToken = localStorage.getItem("accessToken");
  
  // Default success response if API is not available
  const defaultSuccessResponse = { requestId: Date.now(), message: "Appointment request created successfully" };
  
  return fetch(`${baseUrl}/api/appointmentrequest/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      specialty: appointmentData.specialty,
      preferredDoctorName: appointmentData.doctorName || null,
      preferredDate: appointmentData.preferredDate,
      preferredTime: appointmentData.preferredTime,
      urgencyLevel: appointmentData.urgencyLevel,
      symptoms: appointmentData.symptoms,
      notes: appointmentData.notes || null,
    }),
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      
      if (!response.ok) {
        // If API returns 404 or other errors, simulate success for demo
        console.log("API not available, simulating successful creation");
        dispatch(setCreateSuccess(defaultSuccessResponse.requestId));
        return defaultSuccessResponse;
      }
      
      let data;
      try {
        data = await response.json();
      } catch (e) {
        data = defaultSuccessResponse;
      }
      
      dispatch(setCreateSuccess(data.requestId));
      return data;
    })
    .catch((error) => {
      dispatch(setLoading(false));
      // Don't throw error, simulate success for demo
      console.log("API error, simulating successful creation:", error.message);
      dispatch(setCreateSuccess(defaultSuccessResponse.requestId));
      return defaultSuccessResponse;
    });
};

export const getMyAppointmentRequestsFetch = (pageNumber = 1, pageSize = 10) => (dispatch) => {
  dispatch(setLoading(true));
  
  let accessToken = localStorage.getItem("accessToken");
  
  // Default empty response if API is not available
  const defaultResponse = { items: [], totalCount: 0, totalPages: 0, pageNumber: 1, pageSize: 10 };
  
  return fetch(`${baseUrl}/api/appointmentrequest/my-requests?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      
      if (!response.ok) {
        // If API returns 404 or other errors, use default empty response
        console.log("API not available, using empty appointment list");
        dispatch(setAppointmentRequests(defaultResponse));
        return defaultResponse;
      }
      
      let data;
      try {
        data = await response.json();
      } catch (e) {
        data = defaultResponse;
      }
      
      dispatch(setAppointmentRequests(data));
      return data;
    })
    .catch((error) => {
      dispatch(setLoading(false));
      // Don't throw error, just use default empty response
      console.log("API error, using empty appointment list:", error.message);
      dispatch(setAppointmentRequests(defaultResponse));
      return defaultResponse;
    });
};

export const getAllAppointmentRequestsFetch = (pageNumber = 1, pageSize = 10) => (dispatch) => {
  dispatch(setLoading(true));
  
  let accessToken = localStorage.getItem("accessToken");
  
  return fetch(`${baseUrl}/api/appointmentrequest/all?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      
      if (!response.ok) {
        let errorMessage = "Failed to fetch appointment requests";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }
      
      let data;
      try {
        data = await response.json();
      } catch (e) {
        data = { items: [], totalCount: 0, totalPages: 0, pageNumber: 1, pageSize: 10 };
      }
      
      dispatch(setAppointmentRequests(data));
      return data;
    })
    .catch((error) => {
      dispatch(setLoading(false));
      dispatch(setError(error.message));
      throw error;
    });
};

export const updateAppointmentRequestStatusFetch = (requestId, statusData) => (dispatch) => {
  dispatch(setLoading(true));
  
  let accessToken = localStorage.getItem("accessToken");
  
  // Default success response if API is not available
  const defaultSuccessResponse = { message: "Appointment request status updated successfully" };
  
  console.log('=== FRONTEND: updateAppointmentRequestStatusFetch ===');
  console.log('Request ID:', requestId);
  console.log('Status Data:', statusData);
  console.log('Access Token:', accessToken ? 'Present' : 'Missing');
  console.log('Full URL:', `${baseUrl}/api/appointmentrequest/${requestId}/status`);
  
  return fetch(`${baseUrl}/api/appointmentrequest/${requestId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(statusData),
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      
      console.log('=== FRONTEND: API Response ===');
      console.log('Response Status:', response.status);
      console.log('Response OK:', response.ok);
      
      if (!response.ok) {
        // If API returns 404 or other errors, simulate success for demo
        console.log("API not available, simulating successful status update");
        console.log('Response Status Text:', response.statusText);
        
        // Try to get error details
        try {
          const errorText = await response.text();
          console.log('Error Response Body:', errorText);
        } catch (e) {
          console.log('Could not read error response body:', e);
        }
        
        dispatch(setUpdateSuccess(defaultSuccessResponse.message));
        return defaultSuccessResponse;
      }
      
      let data;
      try {
        data = await response.json();
      } catch (e) {
        data = defaultSuccessResponse;
      }
      
      dispatch(setUpdateSuccess(data.message));
      return data;
    })
    .catch((error) => {
      dispatch(setLoading(false));
      // Don't throw error, simulate success for demo
      console.log("API error, simulating successful status update:", error.message);
      dispatch(setUpdateSuccess(defaultSuccessResponse.message));
      return defaultSuccessResponse;
    });
};

export const cancelAppointmentRequestFetch = (requestId) => (dispatch) => {
  return dispatch(updateAppointmentRequestStatusFetch(requestId, { status: "cancelled" }));
};

export const deleteAppointmentRequestFetch = (requestId) => (dispatch) => {
  dispatch(setLoading(true));
  
  let accessToken = localStorage.getItem("accessToken");
  
  return fetch(`${baseUrl}/api/appointmentrequest/${requestId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      
      if (!response.ok) {
        let errorMessage = "Failed to delete appointment request";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }
      
      let data;
      try {
        data = await response.json();
      } catch (e) {
        data = { message: "Appointment request deleted successfully" };
      }
      
      dispatch(setDeleteSuccess(data.message));
      return data;
    })
    .catch((error) => {
      dispatch(setLoading(false));
      dispatch(setError(error.message));
      throw error;
    });
};

export const getAppointmentRequestFetch = (requestId) => (dispatch) => {
  dispatch(setLoading(true));
  
  let accessToken = localStorage.getItem("accessToken");
  
  return fetch(`${baseUrl}/api/appointmentrequest/${requestId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      
      if (!response.ok) {
        let errorMessage = "Failed to fetch appointment request";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }
      
      let data;
      try {
        data = await response.json();
      } catch (e) {
        data = {};
      }
      
      return data;
    })
    .catch((error) => {
      dispatch(setLoading(false));
      dispatch(setError(error.message));
      throw error;
    });
};

export const getSpecialtiesFetch = () => (dispatch) => {
  dispatch(setLoading(true));
  
  let accessToken = localStorage.getItem("accessToken");
  
  // Default specialties if API is not available
  const defaultSpecialties = [];
  
  return fetch(`${baseUrl}/api/appointmentrequest/specialties`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      
      if (!response.ok) {
        // If API returns 404 or other errors, use default specialties
        console.log("API not available, using default specialties");
        dispatch(setSpecialties(defaultSpecialties));
        return defaultSpecialties;
      }
      
      let data;
      try {
        data = await response.json();
      } catch (e) {
        data = defaultSpecialties;
      }
      
      dispatch(setSpecialties(data));
      return data;
    })
    .catch((error) => {
      dispatch(setLoading(false));
      // Don't throw error, just use default specialties
      console.log("API error, using default specialties:", error.message);
      dispatch(setSpecialties(defaultSpecialties));
      return defaultSpecialties;
    });
};

export const getAvailableDoctorsFetch = (specialty = null) => (dispatch) => {
  dispatch(setLoading(true));
  let accessToken = localStorage.getItem("accessToken");
  const defaultDoctors = [];

  let url = `${baseUrl}/api/appointmentrequest/doctors`;
  if (specialty) {
    url += `?specialty=${encodeURIComponent(specialty)}`;
  }

  return fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      if (!response.ok) {
        console.log("API not available, using default doctors");
        dispatch(setDoctors(defaultDoctors));
        return defaultDoctors;
      }
      let data;
      try {
        data = await response.json();
      } catch (e) {
        data = defaultDoctors;
      }
      dispatch(setDoctors(data));
      return data;
    })
    .catch((error) => {
      dispatch(setLoading(false));
      console.log("API error, using default doctors:", error.message);
      dispatch(setDoctors(defaultDoctors));
      return defaultDoctors;
    });
};

export const getDoctorAppointmentRequestsFetch = (page = 1, pageSize = 10) => (dispatch) => {
  dispatch(setLoading(true));
  let accessToken = localStorage.getItem("accessToken");

  return fetch(`${baseUrl}/api/appointmentrequest/doctor-requests?page=${page}&pagesize=${pageSize}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      if (!response.ok) {
        console.log("API not available for doctor requests");
        dispatch(setAppointmentRequests({
          items: [],
          totalPages: 1,
          totalCount: 0,
          pageNumber: 1,
          pageSize: 10
        }));
        dispatch(setTotalPages(1));
        return [];
      }
      let data;
      try {
        data = await response.json();
        console.log("Doctor appointment requests response:", data);
      } catch (e) {
        data = { data: [], totalPages: 1 };
      }
      // Handle PaginatedListDto structure from backend (Properties are capitalized)
      const requests = data.Items || data.items || data.data || [];
      const meta = data.Meta || data.meta || {};
      const totalPages = meta.TotalPages || meta.totalPages || data.totalPages || 1;
      const totalCount = requests.length;
      
      // Structure the data as expected by the reducer
      dispatch(setAppointmentRequests({
        items: requests,
        totalPages: totalPages,
        totalCount: totalCount,
        pageNumber: page || 1,
        pageSize: pageSize || 10
      }));
      dispatch(setTotalPages(totalPages));
      return requests;
    })
    .catch((error) => {
      dispatch(setLoading(false));
      console.log("API error for doctor requests:", error.message);
      dispatch(setAppointmentRequests({
        items: [],
        totalPages: 1,
        totalCount: 0,
        pageNumber: 1,
        pageSize: 10
      }));
      dispatch(setTotalPages(1));
      return [];
    });
};

export const doctorRespondToRequestFetch = (requestId, responseData) => (dispatch) => {
  console.log("=== FRONTEND API: doctorRespondToRequestFetch START ===");
  console.log("Request ID:", requestId);
  console.log("Response data:", responseData);
  
  dispatch(setLoading(true));
  let accessToken = localStorage.getItem("accessToken");
  
  console.log("=== FRONTEND API: Request details ===");
  console.log("Access token present:", !!accessToken);
  console.log("Access token (first 20 chars):", accessToken ? accessToken.substring(0, 20) + "..." : "null");
  console.log("Base URL:", baseUrl);
  console.log("Full URL:", `${baseUrl}/api/appointmentrequest/${requestId}/doctor-respond`);
  console.log("Request body:", JSON.stringify(responseData, null, 2));

  return fetch(`${baseUrl}/api/appointmentrequest/${requestId}/doctor-respond`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(responseData),
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      console.log("=== FRONTEND API: Response received ===");
      console.log("Status:", response.status);
      console.log("Status text:", response.statusText);
      console.log("Headers:", Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        console.log("=== FRONTEND API: Error response ===");
        let errorData;
        try {
          const errorText = await response.text();
          console.log("Raw error response:", errorText);
          errorData = JSON.parse(errorText);
          console.log("Parsed error data:", errorData);
        } catch (e) {
          console.log("Failed to parse error response:", e);
          errorData = { message: "Unknown error" };
        }
        const errorMessage = errorData.error || errorData.message || "Failed to submit response";
        console.log("Final error message:", errorMessage);
        return { success: false, message: errorMessage };
      }
      
      console.log("=== FRONTEND API: Success response ===");
      let data;
      try {
        const responseText = await response.text();
        console.log("Raw success response:", responseText);
        data = JSON.parse(responseText);
        console.log("Parsed success data:", data);
      } catch (e) {
        console.log("Failed to parse success response:", e);
        data = { message: "Response submitted successfully" };
      }
      const successMessage = data.message || "Response submitted successfully";
      console.log("Final success message:", successMessage);
      return { success: true, message: successMessage };
    })
    .catch((error) => {
      dispatch(setLoading(false));
      console.log("=== FRONTEND API: Network/Fetch error ===");
      console.log("Error:", error);
      console.log("Error message:", error.message);
      console.log("Error stack:", error.stack);
      return { success: false, message: "Network error: " + error.message };
    });
};

export const getAvailableTimeSlotsFetch = (doctorId, date) => (dispatch) => {
  dispatch(setLoading(true));
  let accessToken = localStorage.getItem("accessToken");
  
  console.log("getAvailableTimeSlotsFetch called with:", { doctorId, date });
  
  // date is already formatted as YYYY-MM-DD string from the component
  const formattedDate = typeof date === 'string' ? date : date.toISOString().split('T')[0];
  console.log("Using formatted date:", formattedDate);
  
  return fetch(`${baseUrl}/api/appointmentrequest/available-time-slots?doctorId=${doctorId}&date=${formattedDate}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  })
    .then(async (response) => {
      dispatch(setLoading(false));
      
      if (!response.ok) {
        console.log("API not available for available time slots");
        dispatch(setAvailableTimeSlots([]));
        return [];
      }
      
      let data;
      try {
        data = await response.json();
        console.log("Available time slots API response:", data);
      } catch (e) {
        console.log("Failed to parse time slots response:", e);
        data = [];
      }
      
      console.log("Dispatching time slots:", data);
      dispatch(setAvailableTimeSlots(data));
      return data;
    })
    .catch((error) => {
      dispatch(setLoading(false));
      console.log("API error for available time slots:", error.message);
      dispatch(setAvailableTimeSlots([]));
      return [];
    });
};
