import { useContext, useState, useEffect } from "react";
import { Button, TextField, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  confirmOTPFetch,
  resendOtpFetch,
} from "./../../store/fetchs/authActions";
import Pace from "pace-js";
import { toast } from "react-toastify";
import {
  confirmOTPFailure,
} from "../../store/reducers/authReducer";
import Translation from "../../language.json";
import { LanguageContext } from "../../LanguageContext";
import "react-toastify/dist/ReactToastify.css";
import "../../assets/styles/Auth/AuthTwoStepVerification.css";
import { useLoading } from "../../LoadingContext";

let PatientTwoStepVerification = () => {
  const { setLoading } = useLoading();
  const { language } = useContext(LanguageContext);
  let dict = Translation[language].patientTwoStepVerification;

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);

  useEffect(() => {
    const localEmail = localStorage.getItem("email");
    if (!localEmail) {
      toast.error("Email is missing");
      navigate("/auth/patient-register");
    } else {
      setEmail(localEmail);
    }
  }, [navigate]);

  const handleOtpChange = (index, value) => {
    if (value.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      
      // Auto-focus next input
      if (value && index < 3) {
        const nextInput = document.getElementById(`otp-${index + 1}`);
        if (nextInput) {
          nextInput.focus();
        }
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
      }
    }
  };

  const handleResendOtp = () => {
    if (!email) return;
    try {
      Pace.restart();
      if (typeof setLoading === 'function') {
        setLoading(true);
      }
      dispatch(resendOtpFetch(email, "patient"))
        .then(() => {
          Pace.stop();
          if (typeof setLoading === 'function') {
            setLoading(false);
          }
          try {
            toast.success("OTP code sent again");
          } catch (toastError) {
            console.error('Toast success error:', toastError);
          }
        })
        .catch((error) => {
          Pace.stop();
          if (typeof setLoading === 'function') {
            setLoading(false);
          }
          try {
            toast.error(error.message);
          } catch (toastError) {
            console.error('Toast error:', toastError);
          }
        });
    } catch (error) {
      console.error('Error in handleResendOtp:', error);
    }
  };

  const handleConfirmOTP = () => {
    const otpString = otp.join("");
    if (otpString.length === 4) {
      try {
        Pace.restart();
        if (typeof setLoading === 'function') {
          setLoading(true);
        }
        dispatch(confirmOTPFetch(email, otpString, "patient"))
          .then(() => {
            Pace.stop();
            if (typeof setLoading === 'function') {
              setLoading(false);
            }
            try {
              toast.success("OTP confirmed");
            } catch (toastError) {
              console.error('Toast success error:', toastError);
            }
            navigate("/auth/patient-complete-registration");
          })
          .catch((error) => {
            Pace.stop();
            if (typeof setLoading === 'function') {
              setLoading(false);
            }
            try {
              toast.error(error.message);
            } catch (toastError) {
              console.error('Toast error:', toastError);
            }
            dispatch(confirmOTPFailure(error.message));
          });
      } catch (error) {
        console.error('Error in handleConfirmOTP:', error);
      }
    } else {
      try {
        toast.error("OTP is not complete");
      } catch (toastError) {
        console.error('Toast error:', toastError);
      }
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
      <h2>{dict.verifyNumber}</h2>
      <p>{dict.enterCode}</p>

      <div className="auth-two-step-verification-input">
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          {otp.map((digit, index) => (
            <TextField
              key={index}
              id={`otp-${index}`}
              value={digit}
              onChange={(e) => handleOtpChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              inputProps={{
                maxLength: 1,
                style: { textAlign: 'center', fontSize: '20px', fontWeight: 'bold' }
              }}
              sx={{
                width: '60px',
                '& .MuiInputBase-root': {
                  borderRadius: '8px',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#e0e0e0',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#426CFF',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#426CFF',
                  },
                },
              }}
            />
          ))}
        </Box>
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
          disabled={otp.join("").length !== 4}
        >
          {dict.next}
        </Button>
      </div>

      <p>
        {dict.resendCode}
        <button
          onClick={handleResendOtp}
          style={{
            border: "none",
            backgroundColor: "transparent",
            color: "#426CFF",
            cursor: "pointer",
          }}
        >
          {dict.click}
        </button>
      </p>

      <Button onClick={() => navigate("/auth/patient-register")}>
        {dict.back}
      </Button>
    </div>
  );
};

export default PatientTwoStepVerification;
