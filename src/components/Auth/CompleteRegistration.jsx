import React, { useContext, useState } from "react";
import {
  Checkbox,
  FormControlLabel,
  InputAdornment,
  OutlinedInput,
  Button,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { MuiTelInput } from "mui-tel-input";
import "../../assets/styles/Auth/CompleteRegistration.css";
import { useDispatch, useSelector } from "react-redux";
import { registerFetch } from "./../../store/fetchs/authActions";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Pace from "pace-js";
import { authFailure } from "../../store/reducers/authReducer";
import Translation from "../../language.json";
import { LanguageContext } from "../../LanguageContext";
import { useLoading } from "../../LoadingContext";

const CompleteRegistration = () => {
  const { setLoading } = useLoading();
  const { language } = useContext(LanguageContext);
  let dict = Translation[language].completeRegistration;

  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [hospital, setHospital] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  const medicalSpecialties = [
    "General Medicine",
    "Cardiology", 
    "Dermatology",
    "Endocrinology",
    "Gastroenterology",
    "Neurology",
    "Orthopedics",
    "Pediatrics",
    "Psychiatry",
    "Radiology",
    "Surgery",
    "Urology",
    "Gynecology",
    "Oncology",
    "Emergency Medicine",
    "Family Medicine",
    "Internal Medicine",
    "Anesthesiology",
    "Pathology",
    "Ophthalmology",
    "ENT (Otolaryngology)",
    "Pulmonology",
    "Nephrology",
    "Rheumatology",
    "Infectious Diseases"
  ];

  const email = localStorage.getItem("email");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  const handleRegister = () => {
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (!email) {
      toast.error("Email not found. Please start from registration again.");
      navigate("/auth/register");
      return;
    }

    try {
      Pace.restart();
      if (typeof setLoading === 'function') {
        setLoading(true);
      }

      dispatch(registerFetch(email, name, surname, hospital, password, "doctor", specialization, phoneNumber))
        .then(() => {
          Pace.stop();
          if (typeof setLoading === 'function') {
            setLoading(false);
          }
          toast.success("Account created successfully");
          navigate("/user");
        })
        .catch((error) => {
          Pace.stop();
          if (typeof setLoading === 'function') {
            setLoading(false);
          }
          toast.error(error.message);
          dispatch(authFailure(error));
        });
    } catch (error) {
      console.error('Error in handleRegister:', error);
      toast.error("An error occurred during registration");
    }
  };

  const isFormValid = () => {
    return (
      password === confirmPassword &&
      password.length > 5 &&
      agreeTerms &&
      name.length > 2 &&
      surname.length > 3 &&
      phoneNumber.length > 9 &&
      hospital.length > 0 &&
      specialization.length > 0
    );
  };

  return (
    <div className="auth-complete-registration-container">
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
          Doctor Registration
        </div>
      </div>
      <h2>{dict.accountInfo}</h2>

      <div className="auth-complete-registration-input">
        <label><strong>{dict.firstName}</strong></label>
        <OutlinedInput
          fullWidth
          placeholder={dict.firstName}
          size="small"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="auth-complete-registration-input">
        <label><strong>{dict.lastName}</strong></label>
        <OutlinedInput
          fullWidth
          placeholder={dict.lastName}
          size="small"
          type="text"
          value={surname}
          onChange={(e) => setSurname(e.target.value)}
        />
      </div>

      <div className="auth-complete-registration-input">
        <label><strong>Phone Number *</strong></label>
        <MuiTelInput
          fullWidth
          size="small"
          value={phoneNumber}
          onChange={(value) => setPhoneNumber(value)}
          defaultCountry="AZ"
          preferredCountries={['AZ', 'TR', 'US', 'GB', 'RU']}
          forceCallingCode
        />
      </div>

      <div className="auth-complete-registration-input">
        <label><strong>{dict.clinic}</strong></label>
        <OutlinedInput
          fullWidth
          placeholder={dict.clinic}
          size="small"
          type="text"
          value={hospital}
          onChange={(e) => setHospital(e.target.value)}
        />
      </div>

      <div className="auth-complete-registration-input">
        <label><strong>Medical Specialization *</strong></label>
        <FormControl fullWidth size="small">
          <Select
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            displayEmpty
          >
            <MenuItem value="" disabled>
              Select your medical specialization
            </MenuItem>
            {medicalSpecialties.map((specialty) => (
              <MenuItem key={specialty} value={specialty}>
                {specialty}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </div>

      <div className="auth-complete-registration-input">
        <label><strong>{dict.password}</strong></label>
        <OutlinedInput
          fullWidth
          placeholder={dict.password}
          size="small"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          endAdornment={
            <InputAdornment position="end">
              <IconButton onClick={handleClickShowPassword} edge="end">
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          }
        />
      </div>

      <div className="auth-complete-registration-input">
        <label><strong>{dict.confirmPassword}</strong></label>
        <OutlinedInput
          fullWidth
          placeholder={dict.confirmPassword}
          size="small"
          type={showPassword ? "text" : "password"}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          endAdornment={
            <InputAdornment position="end">
              <IconButton onClick={handleClickShowPassword} edge="end">
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          }
        />
      </div>

      <div className="auth-complete-registration-input" style={{ display: "flex", justifyContent: "center" }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
            />
          }
          label={dict.agreeTerms}
        />
      </div>

      <div className="auth-complete-registration-input" style={{ height: 45 }}>
        <Button
          variant="contained"
          style={{ width: "100%", height: "100%", backgroundColor: "#426CFF" }}
          onClick={handleRegister}
          disabled={!isFormValid()}
        >
          {dict.complete}
        </Button>
      </div>
    </div>
  );
};

export default CompleteRegistration;
