import React, { useState, useContext } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Button, TextField } from "@mui/material";
import { sendForgotPasswordOtpFetch } from "./../../store/fetchs/authActions";
import Pace from "pace-js";
import { toast } from "react-toastify";
import { forgetPasswordFailure } from "../../store/reducers/authReducer";
import Translation from "../../language.json";
import { LanguageContext } from "../../LanguageContext";
import "react-toastify/dist/ReactToastify.css";
import "../../assets/styles/Auth/Register.css";
import { useLoading } from "../../LoadingContext";

const PatientForgetPassword = () => {
  const { setLoading } = useLoading();
  const { language } = useContext(LanguageContext);
  let forgetPasswordDictionary = Translation[language].forgetPassword;

  const [email, setEmail] = useState("");
  const [isEmailValid, setIsEmailValid] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const validateEmail = (value) => {
    const re = /\S+@\S+\.\S+/;
    return re.test(value);
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    setIsEmailValid(validateEmail(value));
  };

  const handleSendOtp = () => {
    Pace.restart();
    setLoading(true);
    dispatch(sendForgotPasswordOtpFetch(email, "patient"))
      .then(() => {
        Pace.stop();
        setLoading(false);
        toast.success("Verification code sent to your email.");
        navigate("/auth/patient-forgot-password-otp");
      })
      .catch((error) => {
        setLoading(false);
        Pace.stop();
        toast.error(error.message);
        setEmail("");
        dispatch(forgetPasswordFailure(error.message));
      });
  };

  return (
    <div className="auth-register-container">
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          backgroundColor: '#426CFF', 
          color: 'white', 
          padding: '8px 16px', 
          borderRadius: '20px', 
          fontSize: '14px', 
          fontWeight: 'bold',
          marginBottom: '15px'
        }}>
          <span style={{ marginRight: '8px' }}>👤</span>
          Patient Password Reset
        </div>
      </div>
      <h2>{forgetPasswordDictionary.resetPassword}</h2>
      <p style={{ color: '#666', marginBottom: '20px', textAlign: 'center' }}>
        Enter your email address and we'll send you a new password
      </p>
      
      <div className="auth-register-input">
        <label>
          <strong>Email</strong>
        </label>
        <TextField
          fullWidth
          placeholder="example@example.com"
          size="small"
          type="email"
          value={email}
          onChange={handleChange}
        />
      </div>
      <div className="auth-register-input" style={{ height: 45 }}>
        <Button
          variant="contained"
          style={{ width: "100%", height: "100%", backgroundColor: "#426CFF" }}
          onClick={handleSendOtp}
          disabled={!isEmailValid}
        >
          Send Verification Code
        </Button>
      </div>
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <Button 
          onClick={() => navigate("/auth/patient-login")}
          style={{ color: '#426CFF' }}
        >
          {forgetPasswordDictionary.back}
        </Button>
      </div>
    </div>
  );
};

export default PatientForgetPassword;
