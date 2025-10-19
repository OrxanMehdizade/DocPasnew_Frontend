import React, { useState, useEffect, useContext } from "react";
import {
  Card,
  CardContent,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Button,
  Box,
  Alert,
  CircularProgress,
} from "@mui/material";
import { TimePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useDispatch, useSelector } from "react-redux";
import { updateProfileData } from "../../store/fetchs/profileActions";
import Translation from "../../language.json";
import { LanguageContext } from "../../LanguageContext";
import { toast } from "react-toastify";

const daysOfWeek = [
  { key: "monday", labelKey: "monday" },
  { key: "tuesday", labelKey: "tuesday" },
  { key: "wednesday", labelKey: "wednesday" },
  { key: "thursday", labelKey: "thursday" },
  { key: "friday", labelKey: "friday" },
  { key: "saturday", labelKey: "saturday" },
  { key: "sunday", labelKey: "sunday" },
];

const WorkingHoursManager = () => {
  const { language } = useContext(LanguageContext);
  const dict = Translation[language].workingHours;
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.profile);
  const profileData = useSelector((state) => state.profile.profile);

  const [workingHours, setWorkingHours] = useState({
    monday: { enabled: false, start: null, end: null },
    tuesday: { enabled: false, start: null, end: null },
    wednesday: { enabled: false, start: null, end: null },
    thursday: { enabled: false, start: null, end: null },
    friday: { enabled: false, start: null, end: null },
    saturday: { enabled: false, start: null, end: null },
    sunday: { enabled: false, start: null, end: null },
  });

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [appointmentDuration, setAppointmentDuration] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    console.log("WorkingHoursManager - Profile Data:", profileData);
    if (profileData) {
      const parseTimeOnly = (timeString) => {
        if (!timeString) return null;
        // TimeOnly is serialized as "HH:mm:ss" format
        const [hours, minutes] = timeString.split(':').map(Number);
        return dayjs().hour(hours).minute(minutes);
      };

      // Initialize appointment duration
      if (profileData.appointmentDuration) {
        const duration = profileData.appointmentDuration;
        // Convert TimeOnly to minutes for the dropdown
        const durationMinutes = duration.Hour * 60 + duration.Minute;
        setAppointmentDuration(durationMinutes);
      } else {
        // Set default appointment duration to 1 hour if none is set
        setAppointmentDuration(60);
      }

      const hours = {
        monday: {
          enabled: !!(profileData.mondayStart && profileData.mondayEnd),
          start: parseTimeOnly(profileData.mondayStart),
          end: parseTimeOnly(profileData.mondayEnd),
        },
        tuesday: {
          enabled: !!(profileData.tuesdayStart && profileData.tuesdayEnd),
          start: parseTimeOnly(profileData.tuesdayStart),
          end: parseTimeOnly(profileData.tuesdayEnd),
        },
        wednesday: {
          enabled: !!(profileData.wednesdayStart && profileData.wednesdayEnd),
          start: parseTimeOnly(profileData.wednesdayStart),
          end: parseTimeOnly(profileData.wednesdayEnd),
        },
        thursday: {
          enabled: !!(profileData.thursdayStart && profileData.thursdayEnd),
          start: parseTimeOnly(profileData.thursdayStart),
          end: parseTimeOnly(profileData.thursdayEnd),
        },
        friday: {
          enabled: !!(profileData.fridayStart && profileData.fridayEnd),
          start: parseTimeOnly(profileData.fridayStart),
          end: parseTimeOnly(profileData.fridayEnd),
        },
        saturday: {
          enabled: !!(profileData.saturdayStart && profileData.saturdayEnd),
          start: parseTimeOnly(profileData.saturdayStart),
          end: parseTimeOnly(profileData.saturdayEnd),
        },
        sunday: {
          enabled: !!(profileData.sundayStart && profileData.sundayEnd),
          start: parseTimeOnly(profileData.sundayStart),
          end: parseTimeOnly(profileData.sundayEnd),
        },
      };
      setWorkingHours(hours);
    }
  }, [profileData]);

  const handleDayToggle = (day) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        enabled: !prev[day].enabled,
        start: !prev[day].enabled ? dayjs().hour(9).minute(0) : null,
        end: !prev[day].enabled ? dayjs().hour(17).minute(0) : null,
      }
    }));
  };

  const handleTimeChange = (day, field, value) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      }
    }));
  };

  const handleSave = async () => {
    try {
      console.log("=== FRONTEND: WorkingHoursManager handleSave called ===");
      console.log("Current working hours state:", workingHours);
      console.log("Current profile data:", profileData);
      
      if (!profileData) {
        console.log("=== FRONTEND: No profile data, showing error ===");
        toast.error("Profile data not loaded. Please refresh the page.");
        return;
      }

      // Use default appointment duration if none is set
      const finalAppointmentDuration = appointmentDuration || 60; // Default to 1 hour

      // Send working hours with required fields from profile data
      const updateData = {
        // Required fields from profile data (with fallbacks)
        HospitalName: profileData.hospitalName || "Default Hospital",
        Specialization: profileData.specialization || "General Medicine",
        Email: profileData.email || "",
        WorkPhone: profileData.workPhone || "",
        ProfileImageUrl: profileData.profileImageUrl || "",
        // Convert appointment duration to TimeOnly format (HH:mm:ss)
        AppointmentDuration: finalAppointmentDuration ? 
          `${Math.floor(finalAppointmentDuration / 60).toString().padStart(2, '0')}:${(finalAppointmentDuration % 60).toString().padStart(2, '0')}:00` : 
          null,
        
        // Working hours
        MondayStart: workingHours.monday.enabled && workingHours.monday.start ? 
          `${workingHours.monday.start.format('HH:mm')}:00` : null,
        MondayEnd: workingHours.monday.enabled && workingHours.monday.end ? 
          `${workingHours.monday.end.format('HH:mm')}:00` : null,
        TuesdayStart: workingHours.tuesday.enabled && workingHours.tuesday.start ? 
          `${workingHours.tuesday.start.format('HH:mm')}:00` : null,
        TuesdayEnd: workingHours.tuesday.enabled && workingHours.tuesday.end ? 
          `${workingHours.tuesday.end.format('HH:mm')}:00` : null,
        WednesdayStart: workingHours.wednesday.enabled && workingHours.wednesday.start ? 
          `${workingHours.wednesday.start.format('HH:mm')}:00` : null,
        WednesdayEnd: workingHours.wednesday.enabled && workingHours.wednesday.end ? 
          `${workingHours.wednesday.end.format('HH:mm')}:00` : null,
        ThursdayStart: workingHours.thursday.enabled && workingHours.thursday.start ? 
          `${workingHours.thursday.start.format('HH:mm')}:00` : null,
        ThursdayEnd: workingHours.thursday.enabled && workingHours.thursday.end ? 
          `${workingHours.thursday.end.format('HH:mm')}:00` : null,
        FridayStart: workingHours.friday.enabled && workingHours.friday.start ? 
          `${workingHours.friday.start.format('HH:mm')}:00` : null,
        FridayEnd: workingHours.friday.enabled && workingHours.friday.end ? 
          `${workingHours.friday.end.format('HH:mm')}:00` : null,
        SaturdayStart: workingHours.saturday.enabled && workingHours.saturday.start ? 
          `${workingHours.saturday.start.format('HH:mm')}:00` : null,
        SaturdayEnd: workingHours.saturday.enabled && workingHours.saturday.end ? 
          `${workingHours.saturday.end.format('HH:mm')}:00` : null,
        SundayStart: workingHours.sunday.enabled && workingHours.sunday.start ? 
          `${workingHours.sunday.start.format('HH:mm')}:00` : null,
        SundayEnd: workingHours.sunday.enabled && workingHours.sunday.end ? 
          `${workingHours.sunday.end.format('HH:mm')}:00` : null,
      };

      console.log("=== FRONTEND: Sending update data ===", updateData);

      console.log("=== FRONTEND: Calling dispatch(updateProfileData) ===");
      await dispatch(updateProfileData(updateData));
      console.log("=== FRONTEND: dispatch(updateProfileData) completed ===");
      
      setSaveSuccess(true);
      toast.success("Working hours updated successfully");
      
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
    } catch (error) {
      toast.error("Failed to update working hours");
    } finally {
      setSaving(false);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {dict.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {dict.description}
          </Typography>

          {/* Appointment Duration Field */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              {dict.appointmentDurationTitle}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {dict.appointmentDurationDesc}
            </Typography>
            <FormControl fullWidth sx={{ maxWidth: 300 }}>
              <InputLabel>{dict.durationLabel}</InputLabel>
              <Select
                value={appointmentDuration || ''}
                onChange={(e) => setAppointmentDuration(e.target.value)}
                label={dict.durationLabel}
                disabled={!profileData || saving}
              >
                <MenuItem value={15}>{dict.options.min15}</MenuItem>
                <MenuItem value={30}>{dict.options.min30}</MenuItem>
                <MenuItem value={45}>{dict.options.min45}</MenuItem>
                <MenuItem value={60}>{dict.options.h1}</MenuItem>
                <MenuItem value={90}>{dict.options.h1_5}</MenuItem>
                <MenuItem value={120}>{dict.options.h2}</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
              <CircularProgress />
            </Box>
          )}

          {!profileData && !loading && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {dict.profileNotLoaded}
            </Alert>
          )}

          {saveSuccess && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {dict.updatedSuccess}
            </Alert>
          )}

          <Grid container spacing={3}>
            {daysOfWeek.map((day) => (
              <Grid item xs={12} key={day.key}>
                <Box sx={{ 
                  p: 2, 
                  border: '1px solid #e0e0e0', 
                  borderRadius: 1,
                  backgroundColor: workingHours[day.key].enabled ? '#f8f9fa' : '#f5f5f5'
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={workingHours[day.key].enabled}
                          onChange={() => handleDayToggle(day.key)}
                          disabled={!profileData || saving}
                        />
                      }
                      label={
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                          {dict.days[day.labelKey]}
                        </Typography>
                      }
                    />
                  </Box>

                  {workingHours[day.key].enabled && (
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <TimePicker
                          label={dict.startTime}
                          value={workingHours[day.key].start}
                          onChange={(newValue) => handleTimeChange(day.key, 'start', newValue)}
                          disabled={!profileData || saving}
                          slotProps={{
                            textField: {
                              fullWidth: true,
                              size: "small",
                            },
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TimePicker
                          label={dict.endTime}
                          value={workingHours[day.key].end}
                          onChange={(newValue) => handleTimeChange(day.key, 'end', newValue)}
                          disabled={!profileData || saving}
                          slotProps={{
                            textField: {
                              fullWidth: true,
                              size: "small",
                            },
                          }}
                        />
                      </Grid>
                    </Grid>
                  )}

                  {!workingHours[day.key].enabled && (
                    <Typography variant="body2" color="text.secondary">
                      {dict.notWorkingOn} {dict.days[day.labelKey]}
                    </Typography>
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saving || !profileData}
              startIcon={saving && <CircularProgress size={20} />}
            >
              {saving ? dict.saving : dict.save}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </LocalizationProvider>
  );
};

export default WorkingHoursManager;
