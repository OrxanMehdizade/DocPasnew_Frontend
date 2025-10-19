import React, { useContext, useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  IconButton,
} from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import { useDispatch, useSelector } from "react-redux";
import emptyImage from "../../assets/images/sad_emoji.png";
import "../../assets/styles/User/Home/TodayAppointments.css";
import { LanguageContext } from "../../LanguageContext";
import Translation from "../../language.json";

const statusColors = {
  Finished: "green",
  Pending: "orange",
  Cancelled: "red",
};

const PatientTodayAppointments = () => {
  const { language } = useContext(LanguageContext);
  const todayAppointmentsDictionary = Translation[language].patientDashboard.appointments;
  const dispatch = useDispatch();

  // State to track selected date from calendar
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Get real appointment requests from Redux store
  const { appointmentRequests } = useSelector((state) => state.appointmentRequest);

  // Listen for date selection from calendar
  useEffect(() => {
    const handleDateSelection = (event) => {
      console.log("=== APPOINTMENTS COMPONENT: Date selected ===");
      console.log("Selected date:", event.detail.selectedDate);
      setSelectedDate(event.detail.selectedDate);
    };

    window.addEventListener('appointmentDateSelected', handleDateSelection);
    
    // Also check localStorage for any previously selected date
    const storedDate = localStorage.getItem('selectedAppointmentDate');
    if (storedDate) {
      setSelectedDate(storedDate);
    }

    return () => {
      window.removeEventListener('appointmentDateSelected', handleDateSelection);
    };
  }, []);

  // Filter appointments for selected date (check both preferredDate and confirmedDate)
  const patientAppointments = appointmentRequests?.filter(appointment => {
    console.log("=== CHECKING APPOINTMENT FOR DATE ===");
    console.log("Appointment ID:", appointment.id);
    console.log("Selected date:", selectedDate);
    console.log("Preferred date:", appointment.preferredDate);
    console.log("Confirmed date:", appointment.confirmedDate);
    console.log("Status:", appointment.status);
    
    // Check both preferredDate and confirmedDate
    let appointmentDate = null;
    
    // First check confirmedDate (for approved appointments)
    if (appointment.confirmedDate) {
      console.log("Using confirmed date:", appointment.confirmedDate);
      if (appointment.confirmedDate.includes('/')) {
        // Convert MM/DD/YYYY to YYYY-MM-DD
        const [month, day, year] = appointment.confirmedDate.split('/');
        appointmentDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        console.log("Converted confirmed date:", appointmentDate);
      } else {
        // Handle ISO datetime format (2025-10-06T00:00:00) -> extract date part
        appointmentDate = appointment.confirmedDate.split('T')[0];
        console.log("Confirmed date extracted from ISO:", appointmentDate);
      }
    } else if (appointment.preferredDate) {
      // Fallback to preferredDate
      console.log("Using preferred date:", appointment.preferredDate);
      if (appointment.preferredDate.includes('/')) {
        // Convert MM/DD/YYYY to YYYY-MM-DD
        const [month, day, year] = appointment.preferredDate.split('/');
        appointmentDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        console.log("Converted preferred date:", appointmentDate);
      } else {
        // Handle ISO datetime format (2025-10-06T00:00:00) -> extract date part
        appointmentDate = appointment.preferredDate.split('T')[0];
        console.log("Preferred date extracted from ISO:", appointmentDate);
      }
    }
    
    console.log("Final appointment date:", appointmentDate);
    console.log("Selected date:", selectedDate);
    console.log("Date matches:", appointmentDate === selectedDate);
    console.log("---");
    
    return appointmentDate === selectedDate;
  }) || [];

  const handleViewDetails = (appointmentId) => {
    // Navigate to appointment details or show more info
    console.log("View details for appointment:", appointmentId);
  };

  // Dynamic title based on selected date
  const getTitle = () => {
    const today = new Date().toISOString().split('T')[0];
    if (selectedDate === today) {
      return todayAppointmentsDictionary.title;
    } else {
      const dateObj = new Date(selectedDate);
      const formattedDate = dateObj.toLocaleDateString();
      return `Appointments for ${formattedDate}`;
    }
  };

  // Debug logging
  useEffect(() => {
    console.log("=== APPOINTMENTS COMPONENT DEBUG ===");
    console.log("Selected date:", selectedDate);
    console.log("Found appointments:", patientAppointments.length);
    console.log("Appointments:", patientAppointments);
  }, [selectedDate, patientAppointments]);

  return (
    <>
      <h3 style={{ marginTop: 0 }}>{getTitle()}</h3>
      {patientAppointments.length === 0 ? (
        <div className="today-appointment-container">
          <img src={emptyImage} alt="no data" />
          <p>{todayAppointmentsDictionary.noAppointmentsScheduled}</p>
        </div>
      ) : (
        <TableContainer>
          <Table aria-label="patient appointments table">
            <TableBody>
              {patientAppointments.map((appointment, index) => (
                <TableRow key={index}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{appointment.assignedDoctorName || appointment.preferredDoctorName || todayAppointmentsDictionary.notAssigned}</TableCell>
                  <TableCell>{appointment.specialty}</TableCell>
                  <TableCell>{todayAppointmentsDictionary.appointmentRequest}</TableCell>
                  <TableCell>{appointment.preferredTime}</TableCell>
                  <TableCell
                    style={{ color: statusColors[appointment.status] || "orange" }}
                  >
                    {appointment.status === "pending"
                      ? todayAppointmentsDictionary.scheduled
                      : appointment.status === "approved"
                      ? todayAppointmentsDictionary.confirmed
                      : appointment.status === "cancelled"
                      ? todayAppointmentsDictionary.cancelled
                      : appointment.status}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      onClick={() => handleViewDetails(appointment.id)}
                      title={todayAppointmentsDictionary.viewDetails}
                    >
                      <InfoIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  );
};

export default PatientTodayAppointments;
