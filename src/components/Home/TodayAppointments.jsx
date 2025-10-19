import React, { useContext, useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  IconButton,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import { useDispatch, useSelector } from "react-redux";
import emptyImage from "../../assets/images/sad_emoji.png";
import "../../assets/styles/User/Home/TodayAppointments.css";
import { LanguageContext } from "../../LanguageContext";
import Translation from "../../language.json";
import {
  cancelAppointment,
  markAppointmentAsFinished,
} from "../../store/fetchs/appointmentActions";
import { doctorRespondToRequestFetch } from "../../store/fetchs/appointmentRequestActions";

const statusColors = {
  Finished: "green",
  Pending: "orange",
  Cancelled: "red",
  approved: "orange",
  completed: "green",
  cancelled: "red",
};

let TodayAppointments = () => {
  const { language } = useContext(LanguageContext);
  const todayAppointmentsDictionary = Translation[language].todayAppointments;
  const dispatch = useDispatch();

  // State to track selected date from calendar
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Get appointment requests from Redux store instead of appointments
  const { appointmentRequests } = useSelector(state => state.appointmentRequest);

  // Listen for date selection from calendar
  useEffect(() => {
    const handleDateSelection = (event) => {
      console.log("=== DOCTOR APPOINTMENTS COMPONENT: Date selected ===");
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

  // Filter appointment requests for selected date
  const doctorAppointments = appointmentRequests?.filter(appointment => {
    console.log("=== CHECKING DOCTOR APPOINTMENT FOR DATE ===");
    console.log("Appointment ID:", appointment.id);
    console.log("Selected date:", selectedDate);
    console.log("Preferred date:", appointment.preferredDate);
    console.log("Confirmed date:", appointment.confirmedDate);
    console.log("Status:", appointment.status);
    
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

  const handleMarkAsFinished = (id) => {
    // For appointment requests, use doctorRespondToRequestFetch instead
    dispatch(doctorRespondToRequestFetch(id, { status: 'completed', response: 'Appointment completed' }));
    window.location.reload();
  };

  const handleCancel = (id) => {
    // For appointment requests, use doctorRespondToRequestFetch instead
    dispatch(doctorRespondToRequestFetch(id, { status: 'cancelled', response: 'Appointment cancelled' }));
    window.location.reload();
  };

  const getTitle = () => {
    const today = new Date().toISOString().split('T')[0];
    if (selectedDate === today) {
      return todayAppointmentsDictionary.header;
    } else {
      const dateObj = new Date(selectedDate);
      const formattedDate = dateObj.toLocaleDateString();
      return `Appointments for ${formattedDate}`;
    }
  };

  useEffect(() => {
    console.log("=== DOCTOR APPOINTMENTS COMPONENT DEBUG ===");
    console.log("Selected date:", selectedDate);
    console.log("Found appointments:", doctorAppointments.length);
    console.log("Appointments:", doctorAppointments);
  }, [selectedDate, doctorAppointments]);

  return (
    <>
      <h3 style={{ marginTop: 0 }}>{getTitle()}</h3>
      {doctorAppointments.length === 0 ? (
        <div className="today-appointment-container">
          <img src={emptyImage} alt="no data" />
          <p>{todayAppointmentsDictionary.noData}</p>
        </div>
      ) : (
        <TableContainer>
          <Table aria-label="appointments table">
            <TableBody>
              {doctorAppointments.map((appointment, index) => (
                <TableRow key={index}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{appointment.patientFullName || appointment.patientName}</TableCell>
                  <TableCell>{appointment.phoneNumber}</TableCell>
                  <TableCell>{appointment.specialty || appointment.serviceName || "No Service"}</TableCell>
                  <TableCell>{appointment.confirmedTime || appointment.preferredTime || "09:00"}</TableCell>
                  <TableCell
                    style={{ color: statusColors[appointment.status] }}
                  >
                    {appointment.status === "pending" || appointment.status === "Pending"
                      ? todayAppointmentsDictionary.statuses.pending
                      : appointment.status === "approved"
                      ? todayAppointmentsDictionary.statuses.pending
                      : appointment.status === "completed" || appointment.status === "Finished"
                      ? todayAppointmentsDictionary.statuses.finished
                      : appointment.status === "cancelled"
                      ? todayAppointmentsDictionary.statuses.cancelled
                      : todayAppointmentsDictionary.statuses.pending}
                  </TableCell>
                  <TableCell>
                    {(appointment.status === "pending" || appointment.status === "Pending" || appointment.status === "approved") && (
                      <>
                        <IconButton
                          color="primary"
                          onClick={() => handleMarkAsFinished(appointment.id)}
                        >
                          <CheckIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleCancel(appointment.id)}
                        >
                          <CloseIcon />
                        </IconButton>
                      </>
                    )}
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

export default TodayAppointments;
