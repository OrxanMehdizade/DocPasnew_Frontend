import React, { useState, useContext } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Button, TextField } from "@mui/material";
import { sendOtpFetch } from "./../../store/fetchs/authActions";
import Pace from "pace-js";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../assets/styles/Auth/Register.css";
import Translation from "../../language.json";
import { LanguageContext } from "../../LanguageContext";
import { useLoading } from "../../LoadingContext";
import { checkEmailFailure } from "../../store/reducers/authReducer";

const PatientRegister = () => {
  const { setLoading } = useLoading();
  const { language } = useContext(LanguageContext);
  const registerDictionary = Translation[language].patientRegister;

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

  const handleCheckEmail = () => {
    Pace.restart();
    setLoading(true);
    dispatch(sendOtpFetch(email, "patient"))
      .then(() => {
        Pace.stop();
        setLoading(false);
        localStorage.setItem("email", email);
        localStorage.setItem("userType", "patient");
        navigate("/auth/patient-two-step-verification");
      })
      .catch((error) => {
        Pace.stop();
        setLoading(false);
        toast.error(error.message);
        dispatch(checkEmailFailure(error.message));
        setEmail("");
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
          Patient Registration
        </div>
      </div>
      <h2>{registerDictionary.createAccount}</h2>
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
          onClick={handleCheckEmail}
          disabled={!isEmailValid}
        >
          {registerDictionary.next}
        </Button>
      </div>
      <div
        className="auth-register-input"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {registerDictionary.haveAccount}{" "}
        <Link to={"/auth/patient-login"}>{registerDictionary.loginLink}</Link>
      </div>
      <div
        className="auth-register-input"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          marginTop: "20px",
        }}
      >
        <div style={{ 
          borderTop: '1px solid #e0e0e0', 
          paddingTop: '20px', 
          width: '100%', 
          textAlign: 'center' 
        }}>
          <span style={{ color: '#666', fontSize: '14px', marginRight: '10px' }}>Are you a doctor?</span>
          <Link to={"/auth/register"} style={{ 
            color: "#426CFF", 
            textDecoration: "none", 
            fontWeight: 'bold',
            display: 'inline-flex',
            alignItems: 'center'
          }}>
            <span style={{ marginRight: '5px' }}>👨‍⚕️</span>
            {registerDictionary.doctorRegister}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PatientRegister;
