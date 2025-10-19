import React, { useContext, useState } from "react";
import {
  Checkbox,
  FormControlLabel,
  InputAdornment,
  OutlinedInput,
  Button,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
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

const PatientCompleteRegistration = () => {
  const { setLoading } = useLoading();
  const { language } = useContext(LanguageContext);
  let dict = Translation[language].patientCompleteRegistration;

  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  const email = localStorage.getItem("email");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  const handleRegister = () => {
    try {
      if (password !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }

      if (!email) {
        toast.error("Email not found. Please start from registration again.");
        navigate("/auth/patient-register");
        return;
      }
    } catch (error) {
      console.error('Toast error in validation:', error);
    }

    // Convert gender to proper enum format - backend expects integers (0=Male, 1=Female)
    const genderEnum = gender === "male" ? 0 : gender === "female" ? 1 : 0;
    
    console.log("Starting patient registration with:", {
      email,
      name,
      surname,
      fatherName,
      phoneNumber,
      birthDate,
      originalGender: gender,
      convertedGender: genderEnum,
      genderType: typeof genderEnum,
      address,
      userType: "patient"
    });

    Pace.restart();
    if (typeof setLoading === 'function') {
      setLoading(true);
    }

    dispatch(registerFetch(email, name, surname, "", password, "patient", fatherName, phoneNumber, birthDate, genderEnum, address))
      .then(() => {
        Pace.stop();
        if (typeof setLoading === 'function') {
          setLoading(false);
        }
        console.log("Patient registration successful, navigating to /patient");
        console.log("Current localStorage:", {
          accessToken: !!localStorage.getItem("accessToken"),
          userType: localStorage.getItem("userType"),
          email: localStorage.getItem("email")
        });
        try {
          toast.success("Account created successfully");
        } catch (toastError) {
          console.error('Toast success error:', toastError);
        }
        navigate("/patient");
      })
      .catch((error) => {
        Pace.stop();
        if (typeof setLoading === 'function') {
          setLoading(false);
        }
        console.error("Patient registration failed:", error);
        try {
          toast.error(error.message);
        } catch (toastError) {
          console.error('Toast error:', toastError);
        }
        dispatch(authFailure(error));
      });
  };

  const isFormValid = () => {
    return (
      password === confirmPassword &&
      password.length > 5 &&
      agreeTerms &&
      name.length > 2 &&
      surname.length > 3 &&
      fatherName.length > 2 &&
      phoneNumber.length > 9 &&
      birthDate &&
      gender &&
      address.length > 5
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
          <span style={{ marginRight: '8px' }}>👤</span>
          Patient Registration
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
        <label><strong>{dict.fatherName}</strong></label>
        <OutlinedInput
          fullWidth
          placeholder={dict.fatherName}
          size="small"
          type="text"
          value={fatherName}
          onChange={(e) => setFatherName(e.target.value)}
        />
      </div>

      <div className="auth-complete-registration-input">
        <label><strong>{dict.phoneNumber}</strong></label>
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
        <label><strong>{dict.birthDate}</strong></label>
        <OutlinedInput
          fullWidth
          placeholder={dict.birthDate}
          size="small"
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
        />
      </div>

      <div className="auth-complete-registration-input">
        <label><strong>{dict.gender}</strong></label>
        <FormControl fullWidth size="small">
          <Select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            displayEmpty
          >
            <MenuItem value="" disabled>
              {dict.selectGender}
            </MenuItem>
            <MenuItem value="male">{dict.male}</MenuItem>
            <MenuItem value="female">{dict.female}</MenuItem>
          </Select>
        </FormControl>
      </div>

      <div className="auth-complete-registration-input">
        <label><strong>{dict.address}</strong></label>
        <OutlinedInput
          fullWidth
          placeholder={dict.address}
          size="small"
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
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

export default PatientCompleteRegistration;
