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
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import InfoIcon from "@mui/icons-material/Info";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAppointments,
  markAppointmentAsFinished,
  cancelAppointment,
  fetchAppointmentById,
} from "../../store/fetchs/appointmentActions";
import {
  getDoctorAppointmentRequestsFetch,
  doctorRespondToRequestFetch,
  updateAppointmentRequestStatusFetch,
} from "../../store/fetchs/appointmentRequestActions";
import EditAppointment from "../EditAppointment/EditAppointment";
import NewAppointment from "../AddAppointment/NewAppointment";
import Translation from "../../language.json";
import "../../assets/styles/User/Appointment/Appointments.css";
import { LanguageContext } from "../../LanguageContext";

const statusColors = {
  Finished: "green",
  Pending: "orange",
  Cancelled: "red",
  completed: "green",
  cancelled: "red",
  Completed: "green",
  Cancelled: "red",
};

const Appointments = () => {
  const { language } = useContext(LanguageContext);
  const appointmentsDictionary = Translation[language].appointments;

  const dispatch = useDispatch();
  const appointments = useSelector((state) => state.appointment.appointments);
  const paginationMeta = useSelector(
    (state) => state.appointment.paginationMeta
  );
  const { appointmentRequests, loading: requestsLoading, error: requestsError, totalPages: requestsTotalPages } = useSelector(state => state.appointmentRequest);
  
  const [activeTab, setActiveTab] = useState(0);
  const [page, setPage] = useState(1);
  const [requestsPage, setRequestsPage] = useState(1);
  const [openEdit, setOpenEdit] = useState(false);
  const [openNew, setOpenNew] = useState(false);
  const [editableAppointment, setEditableAppointment] = useState(null);
  const appointment = useSelector((state) => state.appointment.appointment);
  
  // Appointment requests state
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [responseOpen, setResponseOpen] = useState(false);
  const [responseData, setResponseData] = useState({
    status: "approved",
    response: "",
    confirmedDate: "",
    confirmedTime: ""
  });

  useEffect(() => {
    if (appointment) {
      setEditableAppointment(appointment);
    }
  }, [appointment]);

  useEffect(() => {
    dispatch(fetchAppointments(page, 10));
  }, [dispatch, page]);

  useEffect(() => {
    dispatch(getDoctorAppointmentRequestsFetch(requestsPage, 10));
  }, [dispatch, requestsPage]);

  const handleOpenNew = () => setOpenNew(true);
  const handleCloseNew = () => setOpenNew(false);

  const handleOpenEdit = () => setOpenEdit(true);
  const handleCloseEdit = () => setOpenEdit(false);

  const handleEdit = async (id) => {
    await dispatch(fetchAppointmentById(id));
    handleOpenEdit();
  };

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleRequestsPageChange = (event, value) => {
    setRequestsPage(value);
  };

  const handleMarkAsFinished = (id) => {
    dispatch(markAppointmentAsFinished(id)).then(() =>
      dispatch(fetchAppointments(page, 10))
    );
  };

  const handleCancel = (id) => {
    dispatch(cancelAppointment(id)).then(() =>
      dispatch(fetchAppointments(page, 10))
    );
  };

  const refreshAppointments = () => {
    dispatch(fetchAppointments(page, 10));
  };

  // Appointment requests handlers
  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setDetailsOpen(true);
  };

  const handleRespond = (request) => {
    setSelectedRequest(request);
    
    // Format date for HTML date input (yyyy-MM-dd)
    let formattedDate = "";
    if (request.preferredDate) {
      // Use the date string directly to avoid timezone issues
      // If it's already in YYYY-MM-DD format, use it as is
      if (typeof request.preferredDate === 'string' && request.preferredDate.includes('-')) {
        formattedDate = request.preferredDate.split('T')[0]; // Gets yyyy-MM-dd part
      } else {
        // If it's a different format, create date in local timezone
        const date = new Date(request.preferredDate);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        formattedDate = `${year}-${month}-${day}`;
      }
    }
    
    // Ensure time is in valid format and within allowed range
    let formattedTime = request.preferredTime || "09:00";
    const validTimes = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];
    if (!validTimes.includes(formattedTime)) {
      formattedTime = "09:00"; // Default to first valid time
    }
    
    setResponseData({
      status: "approved",
      response: "",
      confirmedDate: formattedDate,
      confirmedTime: formattedTime
    });
    setResponseOpen(true);
  };

  const handleSubmitResponse = async () => {
    console.log("=== FRONTEND: handleSubmitResponse START ===");
    console.log("Selected request:", selectedRequest);
    console.log("Raw response data:", responseData);
    
    try {
      // Format the response data for the backend
      const formattedResponseData = {
        status: responseData.status,
        response: responseData.response || "",
        confirmedDate: responseData.status === "approved" && responseData.confirmedDate ? 
          `${responseData.confirmedDate}T00:00:00.000Z` : null, // Keep date as-is with UTC timezone
        confirmedTime: responseData.status === "approved" ? responseData.confirmedTime : null
      };

      console.log("=== FRONTEND: Formatted payload for backend ===");
      console.log("Request ID:", selectedRequest.id);
      console.log("Original confirmedDate:", responseData.confirmedDate);
      console.log("Original confirmedTime:", responseData.confirmedTime);
      console.log("Formatted confirmedDate:", formattedResponseData.confirmedDate);
      console.log("Formatted confirmedTime:", formattedResponseData.confirmedTime);
      console.log("Payload:", JSON.stringify(formattedResponseData, null, 2));
      
      console.log("=== FRONTEND: Calling doctorRespondToRequestFetch ===");
      const result = await dispatch(doctorRespondToRequestFetch(selectedRequest.id, formattedResponseData));
      
      console.log("=== FRONTEND: API call result ===");
      console.log("Success:", result.success);
      console.log("Message:", result.message);
      console.log("Full result:", result);
      
      if (result.success) {
        // Show success message with more context
        const successMessage = responseData.status === "approved" 
          ? "Request approved successfully! The appointment has been scheduled and will appear in your Appointments tab. The patient has also been added to your Patients section."
          : "Request rejected successfully! The patient will be notified of your decision.";
        
        console.log("=== FRONTEND: Success - showing message ===");
        console.log("Success message:", successMessage);
        alert(successMessage);
        
        // Close dialogs
        setResponseOpen(false);
        setDetailsOpen(false);
        setSelectedRequest(null);
        
        // Refresh the data after a small delay to ensure backend has processed the update
        console.log("=== FRONTEND: Refreshing data in 500ms ===");
        setTimeout(async () => {
          console.log("=== FRONTEND: Executing data refresh ===");
          await dispatch(getDoctorAppointmentRequestsFetch(requestsPage, 10));
          console.log("=== FRONTEND: Data refresh completed ===");
        }, 500);
      } else {
        console.log("=== FRONTEND: API call failed ===");
        console.log("Error message:", result.message);
        alert("Failed to submit response: " + result.message);
      }
    } catch (error) {
      console.error("=== FRONTEND: Exception in handleSubmitResponse ===");
      console.error("Error:", error);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      alert("Failed to submit response: " + error.message);
    }
    
    console.log("=== FRONTEND: handleSubmitResponse END ===");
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

  const timeSlots = [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"
  ];

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const renderAppointmentsTab = () => {
    // Combine actual appointments with appointment requests (treat them as confirmed appointments)
    const appointmentRequestsWithDates = appointmentRequests?.filter(request => 
      (request.status === "approved" || request.status === "completed" || request.status === "cancelled") 
      && request.confirmedDate
    ) || [];
    
    // Convert appointment requests to appointment-like objects
    const convertedAppointments = appointmentRequestsWithDates.map(request => ({
      id: `req_${request.id}`, // Prefix to distinguish from real appointments
      patientName: request.patientName || 'Patient',
      phone: request.phoneNumber || 'N/A',
      service: request.specialty || 'General',
      date: request.confirmedDate,
      time: request.confirmedTime || '09:00',
      hospital: request.assignedDoctorName || request.preferredDoctorName || 'Doctor',
      status: request.status === 'approved' ? 'Pending' : 
              request.status === 'completed' ? 'completed' :
              request.status === 'cancelled' ? 'cancelled' : 
              request.status, // Map statuses properly
      isFromRequest: true // Flag to identify these are from requests
    }));

    // Combine real appointments with converted requests
    const allAppointments = [
      ...(appointments || []),
      ...convertedAppointments
    ];

    return (
      <>
        <div className="user-appointment-header">
          <h2>{appointmentsDictionary.header}</h2>
          <Button
            variant="contained"
            className="app-theme-color"
            onClick={() => {
              setEditableAppointment(null);
              handleOpenNew();
            }}
          >
            {appointmentsDictionary.addAppointmentButton}
          </Button>
        </div>
        <div className="user-appointment-content">
          {allAppointments.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary">
                No appointments found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Create new appointments or approve appointment requests
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table aria-label="appointments table">
                <TableHead>
                  <TableRow>
                    <TableCell className="user-table-header">#</TableCell>
                    <TableCell className="user-table-header">{appointmentsDictionary.fullName}</TableCell>
                    <TableCell className="user-table-header deactive">
                      {appointmentsDictionary.phone}
                    </TableCell>
                    <TableCell className="user-table-header deactive">
                      {appointmentsDictionary.service}
                    </TableCell>
                    <TableCell className="user-table-header">{appointmentsDictionary.date}</TableCell>
                    <TableCell className="user-table-header">{appointmentsDictionary.time}</TableCell>
                    <TableCell className="user-table-header deactive">
                      {appointmentsDictionary.hospital}
                    </TableCell>
                    <TableCell className="user-table-header">{appointmentsDictionary.status}</TableCell>
                    <TableCell className="user-table-header">{appointmentsDictionary.action}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {allAppointments.map((appointment, index) => (
                    <TableRow key={appointment.id} className="user-appointment-row">
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{appointment.patientName}</TableCell>
                      <TableCell className="deactive">
                        {appointment.phone}
                      </TableCell>
                      <TableCell className="deactive">
                        {appointment.service}
                      </TableCell>
                      <TableCell>{appointment.date}</TableCell>
                      <TableCell>{appointment.time}</TableCell>
                      <TableCell className="deactive">
                        {appointment.hospital}
                      </TableCell>
                      <TableCell
                        style={{ color: statusColors[appointment.status] }}
                      >
                        {appointment.status === "Pending"
                          ? appointmentsDictionary.statuses.pending
                          : appointment.status === "Finished"
                          ? appointmentsDictionary.statuses.finished
                          : appointment.status === "completed"
                          ? "Completed"
                          : appointment.status === "cancelled"
                          ? "Cancelled"
                          : appointmentsDictionary.statuses.cancelled}
                      </TableCell>
                      <TableCell>
                        {(appointment.status === "Pending" || appointment.status === "pending") && (
                          <>
                            <IconButton
                              color="primary"
                              onClick={() => {
                                if (appointment.isFromRequest) {
                                  // For appointment requests, update the status to "completed"
                                  const requestId = appointment.id.replace('req_', '');
                                  console.log('=== FRONTEND: Marking appointment request as completed ===');
                                  console.log('Request ID:', requestId);
                                  console.log('Appointment ID:', appointment.id);
                                  
                                  // Use the working doctorRespondToRequestFetch function
                                  dispatch(doctorRespondToRequestFetch(requestId, { 
                                    status: "completed",
                                    response: "Appointment completed successfully"
                                  })).then((result) => {
                                    console.log('=== FRONTEND: Status update result ===', result);
                                    // Refresh the appointment requests
                                    dispatch(getDoctorAppointmentRequestsFetch(requestsPage, 10));
                                    alert('Appointment marked as completed!');
                                  }).catch((error) => {
                                    console.error('=== FRONTEND: Status update error ===', error);
                                    alert('Failed to update appointment status: ' + error.message);
                                  });
                                } else {
                                  // For real appointments, use the normal finish function
                                  handleMarkAsFinished(appointment.id);
                                }
                              }}
                              title="Mark as Finished"
                            >
                              <CheckIcon />
                            </IconButton>
                            <IconButton
                              color="error"
                              onClick={() => {
                                if (appointment.isFromRequest) {
                                  // For appointment requests, update the status to "cancelled"
                                  const requestId = appointment.id.replace('req_', '');
                                  console.log('=== FRONTEND: Cancelling appointment request ===');
                                  console.log('Request ID:', requestId);
                                  
                                  // Use the working doctorRespondToRequestFetch function
                                  dispatch(doctorRespondToRequestFetch(requestId, { 
                                    status: "cancelled",
                                    response: "Appointment cancelled by doctor"
                                  })).then((result) => {
                                    console.log('=== FRONTEND: Cancel result ===', result);
                                    // Refresh the appointment requests
                                    dispatch(getDoctorAppointmentRequestsFetch(requestsPage, 10));
                                    alert('Appointment cancelled!');
                                  }).catch((error) => {
                                    console.error('=== FRONTEND: Cancel error ===', error);
                                    alert('Failed to cancel appointment: ' + error.message);
                                  });
                                } else {
                                  // For real appointments, use the normal cancel function
                                  handleCancel(appointment.id);
                                }
                              }}
                              title="Cancel Appointment"
                            >
                              <CloseIcon />
                            </IconButton>
                          </>
                        )}
                        {appointment.isFromRequest && (
                          <IconButton
                            color="info"
                            onClick={() => {
                              // Find the original request
                              const requestId = appointment.id.replace('req_', '');
                              console.log('=== FRONTEND: Info button clicked ===');
                              console.log('Appointment ID:', appointment.id);
                              console.log('Request ID to find:', requestId);
                              console.log('Available appointment requests:', appointmentRequests?.length || 0);
                              console.log('Appointment requests:', appointmentRequests);
                              
                              const originalRequest = appointmentRequests?.find(req => req.id == requestId);
                              console.log('Found original request:', originalRequest);
                              
                              if (originalRequest) {
                                handleViewDetails(originalRequest);
                              } else {
                                console.error('Original request not found for ID:', requestId);
                                alert('Request details not found. Please refresh the page.');
                              }
                            }}
                            title="View Request Details"
                          >
                            <InfoIcon />
                          </IconButton>
                        )}
                        {!appointment.isFromRequest && (
                          <IconButton
                            color="default"
                            onClick={() => handleEdit(appointment.id)}
                            title="Edit Appointment"
                          >
                            <EditIcon />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </div>
        <Box
          display="flex"
          justifyContent="center"
          className="pagination-container"
        >
          <Pagination
            count={paginationMeta ? paginationMeta.totalPages : 1}
            page={page}
            onChange={handlePageChange}
            color="primary"
            className="app-theme-color"
          />
        </Box>
      </>
    );
  };

  const renderRequestsTab = () => (
    <>
      <div className="user-appointment-header">
        <h2>{appointmentsDictionary.requests.header}</h2>
        <Typography variant="body2" color="text.secondary">
          {appointmentsDictionary.requests.subheader}
        </Typography>
      </div>

      <div className="user-appointment-content">
        {requestsLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        )}
        
        {requestsError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {requestsError}
          </Alert>
        )}
        
        {!requestsLoading && (
          <TableContainer>
            <Table aria-label="appointment requests table">
              <TableHead>
                <TableRow>
                  <TableCell className="user-table-header">{appointmentsDictionary.requests.table.patient}</TableCell>
                  <TableCell className="user-table-header">{appointmentsDictionary.requests.table.specialty}</TableCell>
                  <TableCell className="user-table-header">{appointmentsDictionary.requests.table.preferredDate}</TableCell>
                  <TableCell className="user-table-header">{appointmentsDictionary.requests.table.preferredTime}</TableCell>
                  <TableCell className="user-table-header">{appointmentsDictionary.requests.table.urgency}</TableCell>
                  <TableCell className="user-table-header">{appointmentsDictionary.requests.table.status}</TableCell>
                  <TableCell className="user-table-header">{appointmentsDictionary.requests.table.actions}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {appointmentRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="h6" color="text.secondary">
                        {appointmentsDictionary.requests.empty}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  appointmentRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {request.patientName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {request.patientEmail}
                        </Typography>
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
                            onClick={() => handleViewDetails(request)}
                            title={appointmentsDictionary.requests.viewDetails}
                          >
                            <VisibilityIcon />
                          </IconButton>
                          {request.status === "pending" && (
                            <>
                              <IconButton
                                color="success"
                                onClick={() => handleRespond(request)}
                                title={appointmentsDictionary.requests.approve}
                              >
                                <CheckCircleIcon />
                              </IconButton>
                              <IconButton
                                color="error"
                                onClick={() => {
                                  setSelectedRequest(request);
                                  setResponseData({ 
                                    status: "rejected", 
                                    response: "",
                                    confirmedDate: "",
                                    confirmedTime: ""
                                  });
                                  setResponseOpen(true);
                                }}
                                title={appointmentsDictionary.requests.reject}
                              >
                                <CancelIcon />
                              </IconButton>
                            </>
                          )}
                          {request.status === "approved" && (
                            <Typography variant="caption" color="success.main" sx={{ ml: 1, fontWeight: 'bold' }}>
                              {appointmentsDictionary.requests.approvedMark}
                            </Typography>
                          )}
                          {request.status === "rejected" && (
                            <Typography variant="caption" color="error.main" sx={{ ml: 1, fontWeight: 'bold' }}>
                              {appointmentsDictionary.requests.rejectedMark}
                            </Typography>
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

        {!requestsLoading && requestsTotalPages > 1 && (
          <Box
            display="flex"
            justifyContent="center"
            className="pagination-container"
            sx={{ mt: 3 }}
          >
            <Pagination
              count={requestsTotalPages}
              page={requestsPage}
              onChange={handleRequestsPageChange}
              color="primary"
              className="app-theme-color"
            />
          </Box>
        )}
      </div>
    </>
  );

  return (
    <div className="user-appointment-container user-box-shadow">
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="appointments tabs">
          <Tab label={appointmentsDictionary.tabs?.appointments || 'Appointments'} />
          <Tab label={appointmentsDictionary.tabs?.requests || 'Appointment Requests'} />
        </Tabs>
      </Box>

      {activeTab === 0 && renderAppointmentsTab()}
      {activeTab === 1 && renderRequestsTab()}

      <EditAppointment
        open={openEdit}
        handleClose={handleCloseEdit}
        appointment={editableAppointment}
        refreshAppointments={refreshAppointments}
      />
      <NewAppointment open={openNew} handleClose={handleCloseNew} />

      {/* Request Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {appointmentsDictionary.requestDetails.title}
        </DialogTitle>
        <DialogContent>
          {selectedRequest && (
            <Box sx={{ mt: 2 }}>
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {appointmentsDictionary.requestDetails.patientInfo}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>{appointmentsDictionary.requestDetails.name}:</strong> {selectedRequest.patientName}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>{appointmentsDictionary.requestDetails.email}:</strong> {selectedRequest.patientEmail}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>{appointmentsDictionary.requestDetails.phone}:</strong> {selectedRequest.patientPhone || "Not provided"}
                  </Typography>
                </CardContent>
              </Card>

              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {appointmentsDictionary.requestDetails.requestInfo}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Specialty:</strong> {selectedRequest.specialty}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>{appointmentsDictionary.requestDetails.preferredDoctor}:</strong> {selectedRequest.preferredDoctorName || appointmentsDictionary.requestDetails.anyDoctor}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>{appointmentsDictionary.requestDetails.preferredDate}:</strong> {new Date(selectedRequest.preferredDate).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>{appointmentsDictionary.requestDetails.preferredTime}:</strong> {selectedRequest.preferredTime}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>{appointmentsDictionary.requestDetails.urgency}:</strong> {selectedRequest.urgencyLevel.charAt(0).toUpperCase() + selectedRequest.urgencyLevel.slice(1)}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>{appointmentsDictionary.requestDetails.symptoms}:</strong> {selectedRequest.symptoms}
                  </Typography>
                  {selectedRequest.notes && (
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>{appointmentsDictionary.requestDetails.additionalNotes}:</strong> {selectedRequest.notes}
                    </Typography>
                  )}
                  <Typography variant="body2">
                    <strong>{appointmentsDictionary.requestDetails.status}:</strong>{" "}
                    <Chip
                      label={selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                      color={getStatusColor(selectedRequest.status)}
                      size="small"
                    />
                  </Typography>
                </CardContent>
              </Card>

              {(selectedRequest.response || selectedRequest.status !== "pending") && (
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Doctor Response
                    </Typography>
                    {selectedRequest.status === "approved" && (
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, p: 2, backgroundColor: 'success.light', borderRadius: 1 }}>
                        <CheckCircleIcon sx={{ color: 'success.main', mr: 1 }} />
                        <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                          {appointmentsDictionary.requestDetails.approved}
                        </Typography>
                      </Box>
                    )}
                    {selectedRequest.status === "rejected" && (
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, p: 2, backgroundColor: 'error.light', borderRadius: 1 }}>
                        <CancelIcon sx={{ color: 'error.main', mr: 1 }} />
                        <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'error.main' }}>
                          {appointmentsDictionary.requestDetails.rejected}
                        </Typography>
                      </Box>
                    )}
                    {selectedRequest.response && (
                      <Typography variant="body2" sx={{ mb: 2 }}>
                        <strong>Message:</strong> {selectedRequest.response}
                      </Typography>
                    )}
                    
                    {selectedRequest.status === "approved" && selectedRequest.confirmedDate && (
                      <>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong>{appointmentsDictionary.requestDetails.confirmedDate}:</strong> {new Date(selectedRequest.confirmedDate).toLocaleDateString()}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong>{appointmentsDictionary.requestDetails.confirmedTime}:</strong> {selectedRequest.confirmedTime}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                          {appointmentsDictionary.requestDetails.createdInfo}
                        </Typography>
                      </>
                    )}
                    {selectedRequest.responseDate && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontSize: '0.8rem' }}>
                        {appointmentsDictionary.requestDetails.respondedOn}: {new Date(selectedRequest.responseDate).toLocaleString()}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>{appointmentsDictionary.requestDetails.close}</Button>
        </DialogActions>
      </Dialog>

      {/* Response Dialog */}
      <Dialog
        open={responseOpen}
        onClose={() => setResponseOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {appointmentsDictionary.respondDialog.title}
        </DialogTitle>
        <DialogContent>
          <FormControl fullWidth variant="outlined" sx={{ mt: 2 }}>
            <InputLabel id="status-label">{appointmentsDictionary.respondDialog.statusLabel}</InputLabel>
            <Select
              labelId="status-label"
              value={responseData.status}
              onChange={(e) => setResponseData({ ...responseData, status: e.target.value })}
              label={appointmentsDictionary.respondDialog.statusLabel}
            >
              <MenuItem value="approved">{appointmentsDictionary.respondDialog.approve}</MenuItem>
              <MenuItem value="rejected">{appointmentsDictionary.respondDialog.reject}</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label={appointmentsDictionary.respondDialog.responseMessage}
            variant="outlined"
            multiline
            rows={3}
            value={responseData.response}
            onChange={(e) => setResponseData({ ...responseData, response: e.target.value })}
            sx={{ mt: 2 }}
            placeholder={appointmentsDictionary.respondDialog.responsePlaceholder}
          />

          {responseData.status === "approved" && (
            <>
              <TextField
                fullWidth
                label={appointmentsDictionary.respondDialog.confirmedDate}
                type="date"
                value={responseData.confirmedDate}
                onChange={(e) => setResponseData({ ...responseData, confirmedDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{ mt: 2 }}
              />
              <FormControl fullWidth variant="outlined" sx={{ mt: 2 }}>
                <InputLabel id="confirmed-time-label">{appointmentsDictionary.respondDialog.confirmedTime}</InputLabel>
                <Select
                  labelId="confirmed-time-label"
                  value={responseData.confirmedTime}
                  onChange={(e) => setResponseData({ ...responseData, confirmedTime: e.target.value })}
                                      label={appointmentsDictionary.respondDialog.confirmedTime}
                >
                  {timeSlots.map((time) => (
                    <MenuItem key={time} value={time}>
                      {time}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResponseOpen(false)}>{appointmentsDictionary.respondDialog.cancel}</Button>
          <Button onClick={handleSubmitResponse} variant="contained">
            {appointmentsDictionary.respondDialog.submit}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Appointments;
