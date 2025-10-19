import React, { useState, useContext } from "react";
import { InputAdornment, OutlinedInput, Button, IconButton } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { LanguageContext } from "../../LanguageContext";
import { useDispatch } from "react-redux";
import { authFailure } from "../../store/reducers/authReducer";
import { loginFetch } from "./../../store/fetchs/authActions";
import { useLoading } from "../../LoadingContext";
import { toast } from "react-toastify";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Visibility from "@mui/icons-material/Visibility";
import Translation from "../../language.json";
import Pace from "pace-js";
import "react-toastify/dist/ReactToastify.css";
import "../../assets/styles/Auth/Login.css";

const PatientLogin = () => {
  const { setLoading } = useLoading();
  const { language } = useContext(LanguageContext);
  let loginDictionary = Translation[language].patientLogin;
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleClickShowPassword = () => setShowPassword((show) => !show);

  const handleLogin = () => {
    Pace.restart();
    setLoading(true);
    dispatch(loginFetch(email, password, "patient"))
      .then(() => {
        Pace.stop();
        setLoading(false);
        toast.success("Successful login");
        navigate("/patient");
      })
      .catch((error) => {
        Pace.stop();
        setLoading(false);
        toast.error(error.message);
        dispatch(authFailure(error.message));
      });
  };

  return (
    <div className="auth-login-container">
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
          {loginDictionary.patientTitle || 'Patient Login'}
        </div>
      </div>
      <h2>{loginDictionary.welcome}</h2>
      <p>{loginDictionary.loginPrompt}</p>

      <div className="auth-login-input">
        <label>
          <strong>{Translation[language].email}</strong>
        </label>
        <OutlinedInput
          fullWidth
          placeholder="example@example.com"
          size="small"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="auth-login-input">
        <label>
          <strong>{loginDictionary.password}</strong>
        </label>
        <OutlinedInput
          fullWidth
          placeholder={loginDictionary.password}
          size="small"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          endAdornment={
            <InputAdornment position="end">
              <IconButton
                aria-label="toggle password visibility"
                onClick={handleClickShowPassword}
                edge="end"
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          }
        />
      </div>

      <div className="auth-login-input" style={{ height: 45 }}>
        <Button
          variant="contained"
          style={{ width: "100%", height: "100%", backgroundColor: "#426CFF" }}
          onClick={handleLogin}
          disabled={email.length < 5 || password.length < 6}
        >
          {loginDictionary.login}
        </Button>
      </div>

      <div className="auth-login-input" style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
        {loginDictionary.registerPrompt}{" "}
        <Link to={"/auth/patient-register"}>{loginDictionary.registerLink}</Link>
      </div>

      <div className="auth-login-input" style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Link to={"/auth/patient-forget-password"}>
          {loginDictionary.forgetPassword}
        </Link>
      </div>

      <div className="auth-login-input" style={{ display: "flex", justifyContent: "center", alignItems: "center", marginTop: "20px" }}>
        <div style={{ 
          borderTop: '1px solid #e0e0e0', 
          paddingTop: '20px', 
          width: '100%', 
          textAlign: 'center' 
        }}>
          <span style={{ color: '#666', fontSize: '14px', marginRight: '10px' }}>{loginDictionary.areYouDoctor || 'Are you a doctor?'}</span>
          <Link to={"/auth/login"} style={{ 
            color: "#426CFF", 
            textDecoration: "none", 
            fontWeight: 'bold',
            display: 'inline-flex',
            alignItems: 'center'
          }}>
            <span style={{ marginRight: '5px' }}>👨‍⚕️</span>
            {loginDictionary.doctorLogin}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PatientLogin;
