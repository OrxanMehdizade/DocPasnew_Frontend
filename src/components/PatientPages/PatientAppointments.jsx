import React, { useState, useEffect, useContext } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Box,
  Pagination,
  Tabs,
  Tab,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
} from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import CancelIcon from "@mui/icons-material/Cancel";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useDispatch, useSelector } from "react-redux";
import { getMyAppointmentRequestsFetch, cancelAppointmentRequestFetch } from "../../store/fetchs/appointmentRequestActions";
import Translation from "../../language.json";
import "../../assets/styles/User/Appointment/Appointments.css";
import "../../assets/styles/User/Calendar/Calendar.css";
import { LanguageContext } from "../../LanguageContext";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

const statusColors = {
  Finished: "green",
  Pending: "orange",
  Cancelled: "red",
};

const PatientAppointments = () => {
  const { language } = useContext(LanguageContext);
  const appointmentsDictionary = Translation[language].patientDashboard.appointments;
  const appointmentTabsDictionary = Translation[language].patientDashboard.appointmentTabs;
  const appointmentTableDictionary = Translation[language].patientDashboard.appointmentTable;

  const dispatch = useDispatch();
  const { appointmentRequests, loading, error, totalPages } = useSelector(state => state.appointmentRequest);
  
  const [page, setPage] = useState(1);
  const [tabValue, setTabValue] = useState(0);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventDetailsOpen, setEventDetailsOpen] = useState(false);

  // Use approved appointment requests as confirmed appointments
  const confirmedAppointments = appointmentRequests?.filter(request => request.status === "approved") || [];

  useEffect(() => {
    // Fetch appointment requests when component mounts or page changes
    dispatch(getMyAppointmentRequestsFetch(page, 10));
  }, [dispatch, page]);

  // Debug: Log appointment requests data
  useEffect(() => {
    console.log("=== PATIENT CALENDAR DEBUG ===");
    console.log("Appointment requests from Redux:", appointmentRequests);
    console.log("Total requests:", appointmentRequests?.length || 0);
    console.log("Approved requests:", appointmentRequests?.filter(r => r.status === "approved").length || 0);
    console.log("Approved with confirmed date:", appointmentRequests?.filter(r => r.status === "approved" && r.confirmedDate).length || 0);
  }, [appointmentRequests]);

  // Format appointment data for calendar events
  useEffect(() => {
    if (appointmentRequests) {
      console.log("=== CREATING CALENDAR EVENTS ===");
      console.log("All appointment requests:", appointmentRequests);
      
      const approvedRequests = appointmentRequests.filter(request => request.status === "approved");
      console.log("Approved requests:", approvedRequests);
      
      const approvedWithDate = approvedRequests.filter(request => request.confirmedDate);
      console.log("Approved requests with confirmed date:", approvedWithDate);
      
      const events = approvedWithDate.map(request => {
        console.log("Processing appointment request:", request);
          
          // Convert date format from MM/DD/YYYY to YYYY-MM-DD if needed
          let formattedDate = request.confirmedDate;
          if (formattedDate.includes('/')) {
            // Convert MM/DD/YYYY to YYYY-MM-DD
            const [month, day, year] = formattedDate.split('/');
            formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
          }
          
          // Combine date and time for proper FullCalendar display
          const startDateTime = `${formattedDate}T${request.confirmedTime || '09:00'}:00`;
          
          console.log("Created calendar event:", {
            id: request.id,
            title: `${request.specialty} - ${request.assignedDoctorName || request.preferredDoctorName || 'Doctor'}`,
            start: startDateTime
          });
          
          return {
            id: request.id,
            title: `${request.specialty} - ${request.assignedDoctorName || request.preferredDoctorName || 'Doctor'}`,
            start: formattedDate, // Use just the date for all-day events
            allDay: true, // Make it an all-day event
            extendedProps: {
              specialty: request.specialty,
              doctor: request.assignedDoctorName || request.preferredDoctorName || 'Doctor',
              time: request.confirmedTime,
              status: request.status,
              symptoms: request.symptoms,
              notes: request.notes,
              response: request.response
            }
          };
        });
      console.log("=== FINAL CALENDAR EVENTS ===");
      console.log("Total events created:", events.length);
      console.log("Events:", events);
      setCalendarEvents(events);
    } else {
      console.log("No appointment requests available for calendar");
      setCalendarEvents([]);
    }
  }, [appointmentRequests]);

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleViewDetails = (id) => {
    console.log("View appointment details:", id);
    // Navigate to appointment details or show modal
  };

  const handleCancelAppointment = (id) => {
    console.log("Cancel appointment:", id);
    // Implement cancel functionality
  };

  const handleViewRequestDetails = (request) => {
    setSelectedRequest(request);
    setDetailsOpen(true);
  };

  const handleCancelRequest = async (requestId) => {
    try {
      await dispatch(cancelAppointmentRequestFetch(requestId));
      // Refresh the data after cancellation
      dispatch(getMyAppointmentRequestsFetch(page, 10));
    } catch (error) {
      console.error("Failed to cancel appointment request:", error);
    }
  };

  const handleEventClick = (clickInfo) => {
    setSelectedEvent(clickInfo.event);
    setEventDetailsOpen(true);
  };

  const handleCloseEventDetails = () => {
    setEventDetailsOpen(false);
    setSelectedEvent(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "warning";
      case "approved":
        return "success";
      case "rejected":
        return "error";
      default:
        return "default";
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case "low":
        return "success";
      case "medium":
        return "warning";
      case "high":
        return "error";
      case "urgent":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <div className="user-appointment-container user-box-shadow">
      <div className="user-appointment-header">
        <h2>{appointmentsDictionary.title}</h2>
        <Typography variant="body2" color="text.secondary">
          {appointmentsDictionary.subtitle}
        </Typography>
      </div>

      <div className="user-appointment-content">
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="appointment tabs">
            <Tab label={appointmentTabsDictionary.confirmedAppointments} />
            <Tab label={appointmentTabsDictionary.requestedAppointments} />
            <Tab label={appointmentTabsDictionary.calendar || "Calendar"} />
          </Tabs>
        </Box>

        {/* Confirmed Appointments Tab */}
        {tabValue === 0 && (
          <TableContainer>
            <Table aria-label="confirmed appointments table">
              <TableHead>
                <TableRow>
                  <TableCell className="user-table-header">#</TableCell>
                  <TableCell className="user-table-header">{appointmentTableDictionary.doctor}</TableCell>
                  <TableCell className="user-table-header">{appointmentTableDictionary.specialty}</TableCell>
                  <TableCell className="user-table-header">{appointmentTableDictionary.service}</TableCell>
                  <TableCell className="user-table-header">{appointmentTableDictionary.date}</TableCell>
                  <TableCell className="user-table-header">{appointmentTableDictionary.time}</TableCell>
                  <TableCell className="user-table-header">{appointmentTableDictionary.status}</TableCell>
                  <TableCell className="user-table-header">{appointmentTableDictionary.actions}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {confirmedAppointments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="h6" color="text.secondary">
                        {appointmentTableDictionary.noConfirmedAppointments}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  confirmedAppointments.map((appointment, index) => (
                    <TableRow key={appointment.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{appointment.assignedDoctorName || appointment.preferredDoctorName || appointmentTableDictionary.notAssigned}</TableCell>
                      <TableCell>{appointment.specialty}</TableCell>
                      <TableCell>{appointmentTableDictionary.appointmentRequest}</TableCell>
                      <TableCell>{new Date(appointment.preferredDate).toLocaleDateString()}</TableCell>
                      <TableCell>{appointment.preferredTime}</TableCell>
                      <TableCell
                        style={{ color: statusColors[appointment.status] || "green" }}
                      >
                        {appointment.status === "approved"
                          ? appointmentTableDictionary.confirmed
                          : appointment.status === "pending"
                          ? appointmentTableDictionary.pending
                          : appointment.status === "cancelled"
                          ? appointmentTableDictionary.cancelled
                          : appointment.status}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          color="primary"
                          onClick={() => handleViewDetails(appointment.id)}
                          title={appointmentTableDictionary.viewDetails}
                        >
                          <InfoIcon />
                        </IconButton>
                        {appointment.status === "pending" && (
                          <IconButton
                            color="error"
                            onClick={() => handleCancelRequest(appointment.id)}
                            title={appointmentTableDictionary.cancelRequest}
                          >
                            <CancelIcon />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Requested Appointments Tab */}
        {tabValue === 1 && (
          <>
            {loading && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            )}
            
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            
            {!loading && (
              <TableContainer>
                <Table aria-label="requested appointments table">
                  <TableHead>
                    <TableRow>
                      <TableCell className="user-table-header">{appointmentTableDictionary.requestDate}</TableCell>
                      <TableCell className="user-table-header">{appointmentTableDictionary.specialty}</TableCell>
                      <TableCell className="user-table-header">{appointmentTableDictionary.preferredDate}</TableCell>
                      <TableCell className="user-table-header">{appointmentTableDictionary.preferredTime}</TableCell>
                      <TableCell className="user-table-header">{appointmentTableDictionary.urgency}</TableCell>
                      <TableCell className="user-table-header">{appointmentTableDictionary.status}</TableCell>
                      <TableCell className="user-table-header">{appointmentTableDictionary.actions}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {appointmentRequests.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                          <Typography variant="h6" color="text.secondary">
                            {appointmentTableDictionary.noAppointmentRequests}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      appointmentRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell>
                            {new Date(request.requestDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{request.specialty}</TableCell>
                          <TableCell>
                            {new Date(request.preferredDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{request.preferredTime}</TableCell>
                          <TableCell>
                            <Chip
                              label={request.urgencyLevel.charAt(0).toUpperCase() + request.urgencyLevel.slice(1)}
                              color={getUrgencyColor(request.urgencyLevel)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                              color={getStatusColor(request.status)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <IconButton
                                color="primary"
                                onClick={() => handleViewRequestDetails(request)}
                                title={appointmentTableDictionary.viewDetails}
                              >
                                <VisibilityIcon />
                              </IconButton>
                              {request.status === "pending" && (
                                <IconButton
                                  color="error"
                                  onClick={() => handleCancelRequest(request.id)}
                                  title={appointmentTableDictionary.cancelRequest}
                                  disabled={loading}
                                >
                                  <CancelIcon />
                                </IconButton>
                              )}
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}

        {!loading && totalPages > 1 && (
          <Box
            display="flex"
            justifyContent="center"
            className="pagination-container"
            sx={{ mt: 3 }}
          >
            <Pagination
              count={totalPages}
              page={page}
              onChange={handlePageChange}
              color="primary"
              className="app-theme-color"
            />
          </Box>
        )}
      </div>

      {/* Calendar Tab */}
      {tabValue === 2 && (
        <div className="user-calendar-container">
          <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            events={calendarEvents}
            eventClick={handleEventClick}
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "dayGridMonth,dayGridWeek",
            }}
            eventTimeFormat={{
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            }}
            height="auto"
          />
        </div>
      )}

      {/* Request Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Appointment Request Details
        </DialogTitle>
        <DialogContent>
          {selectedRequest && (
            <Box sx={{ mt: 2 }}>
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Request Information
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Request Date:</strong> {new Date(selectedRequest.requestDate).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Specialty:</strong> {selectedRequest.specialty}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Preferred Doctor:</strong> {selectedRequest.preferredDoctorName || "Any available doctor"}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Preferred Date:</strong> {new Date(selectedRequest.preferredDate).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Preferred Time:</strong> {selectedRequest.preferredTime}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Urgency Level:</strong> {selectedRequest.urgencyLevel.charAt(0).toUpperCase() + selectedRequest.urgencyLevel.slice(1)}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Symptoms/Reason:</strong> {selectedRequest.symptoms}
                  </Typography>
                  {selectedRequest.notes && (
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Additional Notes:</strong> {selectedRequest.notes}
                    </Typography>
                  )}
                  <Typography variant="body2">
                    <strong>Status:</strong>{" "}
                    <Chip
                      label={selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                      color={getStatusColor(selectedRequest.status)}
                      size="small"
                    />
                  </Typography>
                </CardContent>
              </Card>

              {selectedRequest.response && (
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Response from Medical Staff
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {selectedRequest.response}
                    </Typography>
                    
                    {selectedRequest.status === "approved" && selectedRequest.confirmedDate && (
                      <>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong>Confirmed Date:</strong> {new Date(selectedRequest.confirmedDate).toLocaleDateString()}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong>Confirmed Time:</strong> {selectedRequest.confirmedTime}
                        </Typography>
                        <Typography variant="body2">
                          <strong>Assigned Doctor:</strong> {selectedRequest.assignedDoctorName}
                        </Typography>
                      </>
                    )}
                  </CardContent>
                </Card>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Calendar Event Details Dialog */}
      <Dialog
        open={eventDetailsOpen}
        onClose={handleCloseEventDetails}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Appointment Details
        </DialogTitle>
        <DialogContent>
          {selectedEvent && (
            <Box sx={{ mt: 2 }}>
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Appointment Information
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Date:</strong> {selectedEvent.start.toDateString()}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Specialty:</strong> {selectedEvent.extendedProps.specialty}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Doctor:</strong> {selectedEvent.extendedProps.doctor}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Time:</strong> {selectedEvent.extendedProps.time}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Status:</strong> {selectedEvent.extendedProps.status.charAt(0).toUpperCase() + selectedEvent.extendedProps.status.slice(1)}
                  </Typography>
                  {selectedEvent.extendedProps.symptoms && (
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Symptoms/Reason:</strong> {selectedEvent.extendedProps.symptoms}
                    </Typography>
                  )}
                  {selectedEvent.extendedProps.notes && (
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Additional Notes:</strong> {selectedEvent.extendedProps.notes}
                    </Typography>
                  )}
                  {selectedEvent.extendedProps.response && (
                    <Typography variant="body2">
                      <strong>Doctor Response:</strong> {selectedEvent.extendedProps.response}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEventDetails}>Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default PatientAppointments;
