import React, { useState, useContext, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Button, TextField, InputAdornment, IconButton } from "@mui/material";
import { resetPasswordFetch } from "./../../store/fetchs/authActions";
import Pace from "pace-js";
import { toast } from "react-toastify";
import { forgetPasswordFailure } from "../../store/reducers/authReducer";
import Translation from "../../language.json";
import { LanguageContext } from "../../LanguageContext";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Visibility from "@mui/icons-material/Visibility";
import "react-toastify/dist/ReactToastify.css";
import "../../assets/styles/Auth/Register.css";
import { useLoading } from "../../LoadingContext";

const PatientResetPassword = () => {
  const { setLoading } = useLoading();
  const { language } = useContext(LanguageContext);
  let forgetPasswordDictionary = Translation[language].forgetPassword;

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const resetEmail = localStorage.getItem("resetEmail");
    const resetOTP = localStorage.getItem("resetOTP");
    
    if (!resetEmail || !resetOTP) {
      toast.error("Missing verification data");
      navigate("/auth/patient-forget-password");
    } else {
      setEmail(resetEmail);
      setOtp(resetOTP);
    }
  }, [navigate]);

  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleClickShowConfirmPassword = () => setShowConfirmPassword((show) => !show);

  const validatePassword = (password) => {
    return password.length >= 6;
  };

  const passwordsMatch = () => {
    return newPassword === confirmPassword && newPassword.length > 0;
  };

  const handleResetPassword = () => {
    if (!validatePassword(newPassword)) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    if (!passwordsMatch()) {
      toast.error("Passwords do not match");
      return;
    }

    Pace.restart();
    setLoading(true);
    dispatch(resetPasswordFetch(email, otp, newPassword, "patient"))
      .then(() => {
        Pace.stop();
        setLoading(false);
        localStorage.removeItem("resetOTP");
        toast.success("Password reset successfully! You can now login with your new password.");
        navigate("/auth/patient-login");
      })
      .catch((error) => {
        setLoading(false);
        Pace.stop();
        toast.error(error.message);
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
          Reset Password
        </div>
      </div>
      <h2>Set New Password</h2>
      <p style={{ color: '#666', marginBottom: '20px', textAlign: 'center' }}>
        Create a new password for your account
      </p>
      
      <div className="auth-register-input">
        <label>
          <strong>New Password</strong>
        </label>
        <TextField
          fullWidth
          placeholder="Enter new password"
          size="small"
          type={showPassword ? "text" : "password"}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label="toggle password visibility"
                  onClick={handleClickShowPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </div>

      <div className="auth-register-input">
        <label>
          <strong>Confirm New Password</strong>
        </label>
        <TextField
          fullWidth
          placeholder="Confirm new password"
          size="small"
          type={showConfirmPassword ? "text" : "password"}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label="toggle password visibility"
                  onClick={handleClickShowConfirmPassword}
                  edge="end"
                >
                  {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </div>

      <div className="auth-register-input" style={{ height: 45 }}>
        <Button
          variant="contained"
          style={{ width: "100%", height: "100%", backgroundColor: "#426CFF" }}
          onClick={handleResetPassword}
          disabled={!validatePassword(newPassword) || !passwordsMatch()}
        >
          Reset Password
        </Button>
      </div>
      
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <Button 
          onClick={() => navigate("/auth/patient-forgot-password-otp")}
          style={{ color: '#426CFF' }}
        >
          Back to Verification
        </Button>
      </div>
    </div>
  );
};

export default PatientResetPassword;

