import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import RightSide from "../components/Auth/RightSide";
import Blob from "../components/Auth/Blob";
import Login from "../components/Auth/Login";
import Register from "../components/Auth/Register";
import PatientLogin from "../components/Auth/PatientLogin";
import PatientRegister from "../components/Auth/PatientRegister";
import AuthFooter from "../components/Auth/AuthFooter";
import AuthHeader from "../components/Auth/AuthHeader";
import AuthTwoStepVerification from "../components/Auth/AuthTwoStepVerification";
import PatientTwoStepVerification from "../components/Auth/PatientTwoStepVerification";
import CompleteRegistration from "../components/Auth/CompleteRegistration";
import PatientCompleteRegistration from "../components/Auth/PatientCompleteRegistration";
import ForgetPassword from "../components/Auth/ForgetPassword";
import PatientForgetPassword from "../components/Auth/PatientForgetPassword";
import PatientForgotPasswordOTP from "../components/Auth/PatientForgotPasswordOTP";
import PatientResetPassword from "../components/Auth/PatientResetPassword";
import DoctorForgotPasswordOTP from "../components/Auth/DoctorForgotPasswordOTP";
import DoctorResetPassword from "../components/Auth/DoctorResetPassword";
import "../assets/styles/Auth/Auth.css";

const Auth = () => {
  let { action } = useParams();
  let navigate = useNavigate();
  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      const userType = localStorage.getItem("userType");
      if (userType === "patient") {
        navigate("/patient");
      } else {
        navigate("/user");
      }
      return;
    }
    if (
      action !== "login" &&
      action !== "register" &&
      action !== "patient-login" &&
      action !== "patient-register" &&
      action !== "patient-two-step-verification" &&
      action !== "patient-complete-registration" &&
      action !== "patient-forget-password" &&
      action !== "patient-forgot-password-otp" &&
      action !== "patient-reset-password" &&
      action !== "forget-password" &&
      action !== "forgot-password-otp" &&
      action !== "doctor-reset-password" &&
      action !== "two-step-verification" &&
      action !== "complete-registration"
    ) {
      navigate("/error404");
    }
  }, [action, navigate]);

  const renderComponent = () => {
    if (action === "login") {
      return <Login />;
    } else if (action === "register") {
      return <Register />;
    } else if (action === "patient-login") {
      return <PatientLogin />;
    } else if (action === "patient-register") {
      return <PatientRegister />;
    } else if (action === "patient-two-step-verification") {
      return <PatientTwoStepVerification />;
    } else if (action === "patient-complete-registration") {
      return <PatientCompleteRegistration />;
    } else if (action === "patient-forget-password") {
      return <PatientForgetPassword />;
    } else if (action === "patient-forgot-password-otp") {
      return <PatientForgotPasswordOTP />;
    } else if (action === "patient-reset-password") {
      return <PatientResetPassword />;
    } else if (action === "forget-password") {
      return <ForgetPassword />;
    } else if (action === "forgot-password-otp") {
      return <DoctorForgotPasswordOTP />;
    } else if (action === "doctor-reset-password") {
      return <DoctorResetPassword />;
    } else if (action === "two-step-verification") {
      return <AuthTwoStepVerification />;
    } else if (action === "complete-registration") {
      return <CompleteRegistration />;
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-left-side">
        <AuthHeader />
        <div className="auth-left-side-middle-container">
          {renderComponent()}
        </div>
        <AuthFooter />
      </div>
      <div className="auth-right-side">
        <RightSide />
        <Blob />
      </div>
    </div>
  );
};

export default Auth;
