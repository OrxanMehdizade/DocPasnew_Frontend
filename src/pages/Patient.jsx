import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PatientHeader from "../components/PatientHeader";
import PatientNavbar from "../components/PatientNavbar";
import PatientHome from "../components/PatientHome/PatientHome";
import PatientAppointments from "../components/PatientPages/PatientAppointments";
import PatientTreatments from "../components/PatientPages/PatientTreatments";
import PatientProfile from "../components/PatientPages/PatientProfile";
import RequestAppointment from "../components/PatientPages/RequestAppointment";
import ChangePassword from "../components/Profile/ChangePassword";
import "../assets/styles/User/User.css";

const Patient = () => {
  const { action, id } = useParams();
  const navigate = useNavigate();
  const [navbarOpen, setNavbarOpen] = useState(false);

  const toggleNavbar = () => {
    setNavbarOpen(!navbarOpen);
  };

  useEffect(() => {
    const handleAuthorization = async () => {
      const accessToken = localStorage.getItem("accessToken");
      const storedUserType = localStorage.getItem("userType");
      
      if (!accessToken) {
        navigate("/auth/patient-login");
        return;
      }

      if (storedUserType !== "patient") {
        navigate("/auth/patient-login");
        return;
      }
    };

    handleAuthorization();
    const validActions = [
      "home",
      "appointments",
      "request-appointment",
      "treatments",
      "profile",
      "change-password"
    ];

    if (!action) {
      navigate("home");
    } else if (!validActions.includes(action)) {
      navigate("/patient/home");
    }
  }, [action, navigate]);

  const renderComponent = () => {
    if (action === "home") {
      return <PatientHome />;
    } else if (action === "appointments") {
      return <PatientAppointments />;
    } else if (action === "request-appointment") {
      return <RequestAppointment />;
    } else if (action === "treatments") {
      return <PatientTreatments />;
    } else if (action === "profile") {
      return <PatientProfile />;
    } else if (action === "change-password") {
      return <ChangePassword />;
    }
  };

  return (
    <div className="user-container">
      <div className="user-header">
        <PatientHeader toggleNavbar={toggleNavbar} />
      </div>
      <div className="user-main-container">{renderComponent()}</div>
      <div className="user-navbar">
        <PatientNavbar isOpen={navbarOpen} toggleNavbar={toggleNavbar} />
      </div>
    </div>
  );
};



export default Patient;
