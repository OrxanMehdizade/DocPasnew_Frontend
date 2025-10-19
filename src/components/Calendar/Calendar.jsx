import React, { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllAppointmentCalendar } from "../../store/fetchs/appointmentActions";
import { getDoctorAppointmentRequestsFetch } from "../../store/fetchs/appointmentRequestActions";
import "../../assets/styles/User/Calendar/Calendar.css";

const Calendar = () => {
  const dispatch = useDispatch();
  const appointments = useSelector(
    (state) => state.appointment.allAppointmentCalendar
  );
  const { appointmentRequests } = useSelector(state => state.appointmentRequest);
  const [open, setOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    dispatch(fetchAllAppointmentCalendar());
    dispatch(getDoctorAppointmentRequestsFetch(1, 100)); // Fetch all appointment requests
  }, [dispatch]);

  useEffect(() => {
    let allEvents = [];

    // Add actual appointments if they exist
    if (appointments && appointments.length > 0) {
      const appointmentEvents = appointments.map((appointment) => ({
        title: appointment.title,
        start: appointment.date,
        extendedProps: {
          time: appointment.time,
          patientName: appointment.patientName,
          service: appointment.service,
          hospital: appointment.hospital,
          status: appointment.status,
          type: 'appointment'
        }
      }));
      allEvents = [...allEvents, ...appointmentEvents];
    }

    // Always add approved appointment requests as confirmed appointments
    if (appointmentRequests && appointmentRequests.length > 0) {
      const requestEvents = appointmentRequests
        .filter(request => request.status === "approved" && request.confirmedDate)
        .map(request => {
          // Convert date format from MM/DD/YYYY to YYYY-MM-DD if needed
          let formattedDate = request.confirmedDate;
          if (formattedDate && formattedDate.includes('/')) {
            const [month, day, year] = formattedDate.split('/');
            formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
          }

          return {
            id: request.id,
            title: `${request.specialty} - ${request.patientName || 'Patient'}`,
            start: formattedDate,
            allDay: true,
            extendedProps: {
              time: request.confirmedTime,
              patientName: request.patientName || 'Patient',
              service: request.specialty,
              hospital: request.assignedDoctorName || request.preferredDoctorName,
              status: 'Pending', // Treat as pending appointment
              symptoms: request.symptoms,
              notes: request.notes,
              response: request.response,
              type: 'confirmed_appointment'
            }
          };
        });
      allEvents = [...allEvents, ...requestEvents];
    }

    setEvents(allEvents);
  }, [appointments, appointmentRequests]);

  const handleEventClick = (clickInfo) => {
    setSelectedEvent(clickInfo.event);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedEvent(null);
  };

  return (
    <div className="user-calendar-container user-box-shadow">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        events={events}
        // height={isMobile && "100%"}
        eventClick={handleEventClick}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,dayGridWeek",
        }}
        eventTimeFormat={{
          // Customize the time format
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }}
      />

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>
          {selectedEvent?.extendedProps?.type === 'confirmed_appointment' ? 'Appointment Details' : 'Appointment Details'}
        </DialogTitle>
        <DialogContent>
          {selectedEvent && (
            <div>
              <p>
                <strong>Title:</strong> {selectedEvent.title}
              </p>
              <p>
                <strong>Date:</strong> {selectedEvent.start.toDateString()}
              </p>
              {selectedEvent.extendedProps.time && (
                <p>
                  <strong>Time:</strong> {selectedEvent.extendedProps.time}
                </p>
              )}
              {selectedEvent.extendedProps.patientName && (
                <p>
                  <strong>Patient:</strong> {selectedEvent.extendedProps.patientName}
                </p>
              )}
              {selectedEvent.extendedProps.service && (
                <p>
                  <strong>Service:</strong> {selectedEvent.extendedProps.service}
                </p>
              )}
              {selectedEvent.extendedProps.hospital && (
                <p>
                  <strong>Doctor:</strong> {selectedEvent.extendedProps.hospital}
                </p>
              )}
              {selectedEvent.extendedProps.status && (
                <p>
                  <strong>Status:</strong> {selectedEvent.extendedProps.status}
                </p>
              )}
              {selectedEvent.extendedProps.symptoms && (
                <p>
                  <strong>Symptoms:</strong> {selectedEvent.extendedProps.symptoms}
                </p>
              )}
              {selectedEvent.extendedProps.notes && (
                <p>
                  <strong>Notes:</strong> {selectedEvent.extendedProps.notes}
                </p>
              )}
              {selectedEvent.extendedProps.response && (
                <p>
                  <strong>Response:</strong> {selectedEvent.extendedProps.response}
                </p>
              )}
              {selectedEvent.extendedProps.type === 'confirmed_appointment' && (
                <p style={{ color: 'green', fontWeight: 'bold' }}>
                  ✅ Confirmed Appointment
                </p>
              )}
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Calendar;
