import {
  APPOINTMENT_REQUEST_LOADING,
  APPOINTMENT_REQUEST_SUCCESS,
  APPOINTMENT_REQUEST_ERROR,
  CREATE_APPOINTMENT_REQUEST_SUCCESS,
  UPDATE_APPOINTMENT_REQUEST_STATUS_SUCCESS,
  DELETE_APPOINTMENT_REQUEST_SUCCESS,
  GET_SPECIALTIES_SUCCESS,
  GET_DOCTORS_SUCCESS,
  GET_AVAILABLE_TIME_SLOTS_SUCCESS,
  SET_TOTAL_PAGES,
} from "../fetchs/appointmentRequestActions";

const initialState = {
  appointmentRequests: [],
  specialties: [],
  doctors: [],
  availableTimeSlots: [],
  loading: false,
  error: null,
  totalCount: 0,
  totalPages: 0,
  pageNumber: 1,
  pageSize: 10,
  successMessage: null,
};

const appointmentRequestReducer = (state = initialState, action) => {
  switch (action.type) {
    case APPOINTMENT_REQUEST_LOADING:
      return {
        ...state,
        loading: action.payload,
        error: null,
      };

    case APPOINTMENT_REQUEST_SUCCESS:
      return {
        ...state,
        appointmentRequests: action.payload.items || [],
        totalCount: action.payload.totalCount || 0,
        totalPages: action.payload.totalPages || 0,
        pageNumber: action.payload.pageNumber || 1,
        pageSize: action.payload.pageSize || 10,
        loading: false,
        error: null,
      };

    case APPOINTMENT_REQUEST_ERROR:
      return {
        ...state,
        loading: false,
        error: action.payload,
        successMessage: null,
      };

    case CREATE_APPOINTMENT_REQUEST_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        successMessage: "Appointment request created successfully",
      };

    case UPDATE_APPOINTMENT_REQUEST_STATUS_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        successMessage: action.payload,
      };

    case DELETE_APPOINTMENT_REQUEST_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        successMessage: action.payload,
      };

    case GET_SPECIALTIES_SUCCESS:
      return {
        ...state,
        specialties: action.payload,
        loading: false,
        error: null,
      };

    case GET_DOCTORS_SUCCESS:
      return {
        ...state,
        doctors: action.payload,
        loading: false,
        error: null,
      };

    case GET_AVAILABLE_TIME_SLOTS_SUCCESS:
      return {
        ...state,
        availableTimeSlots: action.payload,
        loading: false,
        error: null,
      };

    case SET_TOTAL_PAGES:
      return {
        ...state,
        totalPages: action.payload,
      };

    default:
      return state;
  }
};

export default appointmentRequestReducer;
