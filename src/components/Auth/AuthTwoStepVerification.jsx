import { useContext, useState, useEffect } from "react";
import { MuiOtpInput } from "mui-one-time-password-input";
import { Button, TextField } from "@mui/material";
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

let AuthTwoStepVerification = () => {
  const { setLoading } = useLoading();
  const { language } = useContext(LanguageContext);
  let dict = Translation[language].twoStepVerification;

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  useEffect(() => {
    const localEmail = localStorage.getItem("email");
    if (!localEmail) {
      toast.error("Email is missing");
      navigate("/auth/register");
    } else {
      setEmail(localEmail);
    }
  }, [navigate]);

  const handleChange = (newValue) => {
    setOtp(newValue);
  };

  const handleResendOtp = () => {
    if (!email) return;
    Pace.restart();
    setLoading(true);
    dispatch(resendOtpFetch(email))
      .then(() => {
        Pace.stop();
        setLoading(false);
        toast.success("OTP code sent again");
      })
      .catch((error) => {
        Pace.stop();
        setLoading(false);
        toast.error(error.message);
      });
  };

  const handleConfirmOTP = () => {
    if (otp.length === 4) {
      Pace.restart();
      setLoading(true);
      dispatch(confirmOTPFetch(email, otp))
        .then(() => {
          Pace.stop();
          setLoading(false);
          toast.success("OTP confirmed");
          navigate("/auth/complete-registration");
        })
        .catch((error) => {
          Pace.stop();
          setLoading(false);
          toast.error(error.message);
          dispatch(confirmOTPFailure(error.message));
        });
    } else {
      toast.error("OTP is not complete");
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
          <span style={{ marginRight: '8px' }}>👨‍⚕️</span>
          Doctor Verification
        </div>
      </div>
      <h2>{dict.verifyNumber}</h2>
      <p>{dict.enterCode}</p>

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

      <Button onClick={() => navigate("/auth/register")}>
        {dict.back}
      </Button>
    </div>
  );
};

export default AuthTwoStepVerification;
