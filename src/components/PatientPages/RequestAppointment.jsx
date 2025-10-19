import React, { useState, useEffect, useContext } from "react";
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Box,
  CircularProgress,
  Autocomplete,
  Chip,
  Grid,
} from "@mui/material";
import { DatePicker, TimePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useDispatch, useSelector } from "react-redux";
import { 
  createAppointmentRequestFetch, 
  getSpecialtiesFetch, 
  getAvailableDoctorsFetch,
  getAvailableTimeSlotsFetch
} from "../../store/fetchs/appointmentRequestActions";
import Translation from "../../language.json";
import { LanguageContext } from "../../LanguageContext";
import "../../assets/styles/User/Appointment/Appointments.css";

// This will be moved inside the component to use translations

const RequestAppointment = () => {
  const { language } = useContext(LanguageContext);
  const appointmentDictionary = Translation[language].patientDashboard.requestAppointment;

  const urgencyLevels = [
    { value: "low", label: appointmentDictionary.urgencyLevels.low },
    { value: "medium", label: appointmentDictionary.urgencyLevels.medium },
    { value: "high", label: appointmentDictionary.urgencyLevels.high },
    { value: "urgent", label: appointmentDictionary.urgencyLevels.urgent },
  ];

  const dispatch = useDispatch();
  const { loading, specialties, doctors, availableTimeSlots } = useSelector(state => state.appointmentRequest);

  const [formData, setFormData] = useState({
    specialty: "",
    doctorName: "",
    selectedDoctorId: "",
    preferredDate: null,
    preferredTime: null,
    urgencyLevel: "",
    symptoms: "",
    notes: "",
  });

  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    // Load specialties and doctors when component mounts
    console.log("Component mounted, loading specialties...");
    dispatch(getSpecialtiesFetch());
  }, [dispatch]);

  useEffect(() => {
    // Debug: Log specialties when they change
    console.log("Specialties data changed:", specialties);
  }, [specialties]);

  useEffect(() => {
    // Load doctors when specialty changes
    if (formData.specialty) {
      console.log("Loading doctors for specialty:", formData.specialty);
      dispatch(getAvailableDoctorsFetch(formData.specialty));
    }
  }, [dispatch, formData.specialty]);

  useEffect(() => {
    // Debug: Log doctors when they change
    console.log("Doctors data changed:", doctors);
    if (doctors.length > 0) {
      console.log("First doctor structure:", doctors[0]);
      // Check if Dr. Ceyhun is in the list and has working hours
      const ceyhun = doctors.find(d => d.FullName && d.FullName.includes('Ceyhun'));
      if (ceyhun) {
        console.log("Dr. Ceyhun found:", ceyhun);
      }
    }
  }, [doctors]);

  useEffect(() => {
    // Load available time slots when doctor and date change
    if (formData.selectedDoctorId && formData.preferredDate) {
      console.log("Fetching time slots for doctor:", formData.selectedDoctorId, "date:", formData.preferredDate);
      console.log("Date object type:", typeof formData.preferredDate);
      console.log("Date value:", formData.preferredDate);
      
      // Format date for API call - backend expects YYYY-MM-DD string
      const formattedDate = formData.preferredDate.format('YYYY-MM-DD');
      console.log("Formatted date for API:", formattedDate);
      
      dispatch(getAvailableTimeSlotsFetch(formData.selectedDoctorId, formattedDate));
    }
  }, [dispatch, formData.selectedDoctorId, formData.preferredDate]);

  const handleInputChange = (field, value) => {
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }

    // Handle special cases for doctor and date changes
    if (field === 'selectedDoctorId' || field === 'preferredDate') {
      setFormData(prev => ({
        ...prev,
        [field]: value,
        preferredTime: null
      }));
    } else {
      // Regular field update
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.specialty.trim()) {
      newErrors.specialty = "Please select a specialty";
    }

    if (!formData.preferredDate) {
      newErrors.preferredDate = "Please select a preferred date";
    } else if (dayjs(formData.preferredDate).isBefore(dayjs(), 'day')) {
      newErrors.preferredDate = "Please select a future date";
    }

    if (!formData.preferredTime) {
      newErrors.preferredTime = "Please select a preferred time";
    }

    if (!formData.urgencyLevel) {
      newErrors.urgencyLevel = "Please select urgency level";
    }

    if (!formData.symptoms.trim()) {
      newErrors.symptoms = "Please describe your symptoms or reason for visit";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitSuccess(false);
    setSubmitError("");

    if (!validateForm()) {
      return;
    }

    try {
      const appointmentData = {
        specialty: formData.specialty,
        doctorName: formData.doctorName || null,
        preferredDate: dayjs(formData.preferredDate).format("YYYY-MM-DD"),
        preferredTime: dayjs(formData.preferredTime).format("HH:mm"),
        urgencyLevel: formData.urgencyLevel,
        symptoms: formData.symptoms,
        notes: formData.notes || null,
      };

      await dispatch(createAppointmentRequestFetch(appointmentData));
      
      setSubmitSuccess(true);
      setFormData({
        specialty: "",
        doctorName: "",
        selectedDoctorId: "",
        preferredDate: null,
        preferredTime: null,
        urgencyLevel: "",
        symptoms: "",
        notes: "",
      });
      
      // Auto-hide success message after 5 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
      
    } catch (error) {
      setSubmitError(error.message || "Failed to submit appointment request");
    }
  };

  const handleReset = () => {
    setFormData({
      specialty: "",
      doctorName: "",
      selectedDoctorId: "",
      preferredDate: null,
      preferredTime: null,
      urgencyLevel: "",
      symptoms: "",
      notes: "",
    });
    setErrors({});
    setSubmitSuccess(false);
    setSubmitError("");
  };

  return (
    <div className="user-appointment-container user-box-shadow">
      <div className="user-appointment-header">
        <h2>{appointmentDictionary.title}</h2>
        <Typography variant="body2" color="text.secondary">
          {appointmentDictionary.subtitle}
        </Typography>
      </div>

      <div className="user-appointment-content">
        {submitSuccess && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {appointmentDictionary.successMessage}
          </Alert>
        )}

        {submitError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {submitError}
          </Alert>
        )}

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Autocomplete
                    options={specialties || []}
                    value={formData.specialty}
                    onChange={(event, newValue) => {
                      const newSpecialty = newValue || '';
                      handleInputChange('specialty', newSpecialty);
                      
                      // Only reset doctor if specialty actually changed
                      if (newSpecialty !== formData.specialty) {
                        handleInputChange('selectedDoctorId', '');
                        handleInputChange('doctorName', '');
                      }
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={`${appointmentDictionary.specialty} *`}
                        error={!!errors.specialty}
                        helperText={errors.specialty || ((specialties || []).length === 0 ? "No specialties available - doctors need to register first" : "")}
                        fullWidth
                      />
                    )}
                    freeSolo
                    disabled={(specialties || []).length === 0}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Autocomplete
                    options={doctors || []}
                    getOptionLabel={(option) => {
                      console.log("Doctor option:", option);
                      // Handle both possible field names
                      if (typeof option === 'string') return option;
                      return option.FullName || option.fullName || `${option.Name || option.name} ${option.Surname || option.surname}`;
                    }}
                    value={formData.selectedDoctorId ? (doctors || []).find(d => (d.Id || d.id) === formData.selectedDoctorId) : null}
                    onChange={(event, newValue) => {
                      console.log("Doctor selection changed:", newValue);
                      if (newValue && typeof newValue === 'object') {
                        const doctorId = newValue.Id || newValue.id;
                        const doctorName = newValue.FullName || newValue.fullName || `${newValue.Name || newValue.name} ${newValue.Surname || newValue.surname}`;
                        console.log("Setting doctor ID:", doctorId, "Name:", doctorName);
                        handleInputChange('selectedDoctorId', doctorId);
                        handleInputChange('doctorName', doctorName);
                      } else {
                        handleInputChange('selectedDoctorId', '');
                        handleInputChange('doctorName', '');
                      }
                    }}
                    isOptionEqualToValue={(option, value) => {
                      console.log("Comparing options:", option, value);
                      const optionId = option.Id || option.id;
                      const valueId = value.Id || value.id;
                      return optionId === valueId;
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={`${appointmentDictionary.selectDoctor} *`}
                        placeholder={appointmentDictionary.selectDoctor}
                        error={!!errors.selectedDoctorId}
                        helperText={errors.selectedDoctorId || `Available doctors: ${(doctors || []).length}`}
                        fullWidth
                      />
                    )}
                    disabled={!formData.specialty || (doctors || []).length === 0}
                  />
                  {/* Debug info */}
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, ml: 2 }}>
                    Debug: {(doctors || []).length} doctors available, Selected ID: {formData.selectedDoctorId}
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label={`${appointmentDictionary.preferredDate} *`}
                      value={formData.preferredDate}
                      onChange={(newValue) => handleInputChange('preferredDate', newValue)}
                      minDate={dayjs()}
                      maxDate={dayjs().add(3, 'month')}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          error: !!errors.preferredDate,
                          helperText: errors.preferredDate,
                        },
                      }}
                    />
                  </LocalizationProvider>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth error={!!errors.preferredTime}>
                    <InputLabel>Available Time Slots *</InputLabel>
                    <Select
                      value={formData.preferredTime ? dayjs(formData.preferredTime).format("HH:mm") : ""}
                      onChange={(e) => {
                        const timeString = e.target.value;
                        if (timeString) {
                          const [hours, minutes] = timeString.split(':').map(Number);
                          const time = dayjs().hour(hours).minute(minutes);
                          handleInputChange('preferredTime', time);
                        } else {
                          handleInputChange('preferredTime', null);
                        }
                      }}
                      label={`${appointmentDictionary.preferredTime} *`}
                      disabled={!formData.selectedDoctorId || !formData.preferredDate || (availableTimeSlots || []).length === 0}
                    >
                      <MenuItem value="">
                        <em>Select a time slot</em>
                      </MenuItem>
                      {(availableTimeSlots || []).map((timeSlot, index) => (
                        <MenuItem key={index} value={timeSlot}>
                          {timeSlot}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.preferredTime && (
                      <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                        {errors.preferredTime}
                      </Typography>
                    )}
                    {!errors.preferredTime && formData.selectedDoctorId && formData.preferredDate && (availableTimeSlots || []).length === 0 && (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, ml: 2 }}>
                        No available time slots for this doctor on the selected date
                      </Typography>
                    )}
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth error={!!errors.urgencyLevel}>
                    <InputLabel>{`${appointmentDictionary.urgencyLevel} *`}</InputLabel>
                    <Select
                      value={formData.urgencyLevel}
                      onChange={(e) => handleInputChange('urgencyLevel', e.target.value)}
                      label={`${appointmentDictionary.urgencyLevel} *`}
                    >
                      {(urgencyLevels || []).map((level) => (
                        <MenuItem key={level.value} value={level.value}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip
                              size="small"
                              color={
                                level.value === 'urgent' || level.value === 'high' ? 'error' :
                                level.value === 'medium' ? 'warning' : 'success'
                              }
                              label={level.value.toUpperCase()}
                            />
                            {level.label}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.urgencyLevel && (
                      <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                        {errors.urgencyLevel}
                      </Typography>
                    )}
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label={`${appointmentDictionary.symptoms} *`}
                    multiline
                    rows={4}
                    fullWidth
                    value={formData.symptoms}
                    onChange={(e) => handleInputChange('symptoms', e.target.value)}
                    error={!!errors.symptoms}
                    helperText={errors.symptoms || appointmentDictionary.symptomsPlaceholder}
                    placeholder={appointmentDictionary.symptomsHelper}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label={appointmentDictionary.additionalNotes}
                    multiline
                    rows={3}
                    fullWidth
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder={appointmentDictionary.notesPlaceholder}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={handleReset}
                      disabled={loading}
                    >
                      {appointmentDictionary.resetForm}
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={loading}
                      startIcon={loading && <CircularProgress size={20} />}
                    >
                      {loading ? appointmentDictionary.submitting : appointmentDictionary.submitRequest}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>

        <Box sx={{ mt: 3 }}>
          <Alert severity="info">
            <Typography variant="body2">
              <strong>{Translation[language].patientDashboard.requestAppointment.whatHappensNext}</strong>
              <br />
              {Translation[language].patientDashboard.requestAppointment.reviewProcess}
              <br />
              {Translation[language].patientDashboard.requestAppointment.responseTime}
              <br />
              {Translation[language].patientDashboard.requestAppointment.approvalProcess}
              <br />
              {Translation[language].patientDashboard.requestAppointment.trackingInfo}
            </Typography>
          </Alert>
        </Box>
      </div>
    </div>
  );
};

export default RequestAppointment;
