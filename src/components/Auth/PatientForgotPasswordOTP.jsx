import { useContext, useState, useEffect } from "react";
import { MuiOtpInput } from "mui-one-time-password-input";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { sendForgotPasswordOtpFetch } from "./../../store/fetchs/authActions";
import Pace from "pace-js";
import { toast } from "react-toastify";
import Translation from "../../language.json";
import { LanguageContext } from "../../LanguageContext";
import "react-toastify/dist/ReactToastify.css";
import "../../assets/styles/Auth/AuthTwoStepVerification.css";
import { useLoading } from "../../LoadingContext";

let PatientForgotPasswordOTP = () => {
  const { setLoading } = useLoading();
  const { language } = useContext(LanguageContext);
  let dict = Translation[language].twoStepVerification;

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  useEffect(() => {
    const resetEmail = localStorage.getItem("resetEmail");
    if (!resetEmail) {
      toast.error("Email is missing");
      navigate("/auth/patient-forget-password");
    } else {
      setEmail(resetEmail);
    }
  }, [navigate]);

  const handleChange = (newValue) => {
    setOtp(newValue);
  };

  const handleResendOtp = () => {
    if (!email) return;
    Pace.restart();
    setLoading(true);
    dispatch(sendForgotPasswordOtpFetch(email, "patient"))
      .then(() => {
        Pace.stop();
        setLoading(false);
        toast.success("Verification code sent again");
      })
      .catch((error) => {
        Pace.stop();
        setLoading(false);
        toast.error(error.message);
      });
  };

  const handleConfirmOTP = () => {
    if (otp.length === 4) {
      // Store OTP for next step
      localStorage.setItem("resetOTP", otp);
      navigate("/auth/patient-reset-password");
    } else {
      toast.error("Please enter the complete 4-digit code");
    }
  };

  return (
    <div className="auth-two-step-verification-container">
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
          Patient Verification
        </div>
      </div>
      <h2>Verify Your Email</h2>
      <p>Enter the 4-digit verification code sent to your email</p>

      <div className="auth-two-step-verification-input">
        <MuiOtpInput
          value={otp}
          onChange={handleChange}
          length={4}
          autoFocus
          gap={5}
        />
      </div>

      <div className="auth-two-step-verification-input">
        <Button
          variant="contained"
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "#426CFF",
            textTransform: "none",
          }}
          onClick={handleConfirmOTP}
          disabled={otp.length !== 4}
        >
          Verify Code
        </Button>
      </div>

      <p>
        Didn't receive the code?{" "}
        <button
          onClick={handleResendOtp}
          style={{
            border: "none",
            backgroundColor: "transparent",
            color: "#426CFF",
            cursor: "pointer",
            textDecoration: "underline",
            fontSize: "inherit",
          }}
        >
          Resend
        </button>
      </p>
      
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <Button 
          onClick={() => navigate("/auth/patient-forget-password")}
          style={{ color: '#426CFF' }}
        >
          Back to Email
        </Button>
      </div>
    </div>
  );
};

export default PatientForgotPasswordOTP;

