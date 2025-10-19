import React, { useEffect } from "react";
import PatientGeneralStatistics from "./PatientGeneralStatistics";
import PatientHomeCalendar from "./PatientHomeCalendar";
import PatientHomeVideo from "./PatientHomeVideo";
import PatientNewCards from "./PatientNewCards";
import PatientTodayAppointments from "./PatientTodayAppointments";
import { useDispatch } from "react-redux";
import { fetchPatientTreatments } from "../../store/fetchs/treatmentActions";
import { getMyAppointmentRequestsFetch } from "../../store/fetchs/appointmentRequestActions";
import "../../assets/styles/User/Home/Home.css";
import "../../assets/styles/Patient/PatientDashboard.css";

const PatientHome = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    // Fetch patient-specific data
    dispatch(fetchPatientTreatments(1, 10));
    dispatch(getMyAppointmentRequestsFetch(1, 10));
  }, [dispatch]);

  return (
    <div className="patient-dashboard-container">
      <div className="home-container">
        <div className="home-new-cards">
          <PatientNewCards />
        </div>
        <div className="home-general-statistics user-box-shadow">
          <PatientGeneralStatistics />
        </div>
        <div className="home-calendar user-box-shadow">
          <PatientHomeCalendar />
        </div>
        <div className="home-today-appointments user-box-shadow">
          <PatientTodayAppointments />
        </div>
        <div className="home-video">
          <PatientHomeVideo />
        </div>
      </div>
    </div>
  );
};

export default PatientHome;
