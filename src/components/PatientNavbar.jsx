import { Menu, MenuItem, Sidebar } from "react-pro-sidebar";
import { Link } from "react-router-dom";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import HealingRoundedIcon from "@mui/icons-material/HealingRounded";
import AddCircleRoundedIcon from "@mui/icons-material/AddCircleRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import ExitToAppRoundedIcon from "@mui/icons-material/ExitToAppRounded";
import { useContext, useEffect, useRef, useState } from "react";
import Translation from "../language.json";
import { LanguageContext } from "./../LanguageContext";
import { logoutFetch } from "../store/fetchs/authActions";
import { useDispatch } from "react-redux";

let PatientNavbar = ({ isOpen, toggleNavbar }) => {
  const { language } = useContext(LanguageContext);
  const navbarDictionary = Translation[language].navbar;

  const dispatch = useDispatch();
  const [collapsed, setCollapsed] = useState(true);
  const windowWidth = useRef(window.innerWidth);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (windowWidth.current <= 768) setIsMobile(true);
  }, [windowWidth]);

  let handleLogout = () => {
    dispatch(logoutFetch());
  };

  return (
    <div
      style={{ height: "100%" }}
      onMouseEnter={() => {
        if (!isMobile) setCollapsed(false);
      }}
      onMouseLeave={() => {
        if (!isMobile) setCollapsed(true);
      }}
      className={`user-navbar ${isOpen ? "active" : "deactive"}`}
    >
      <Sidebar
        style={{ height: "100%" }}
        backgroundColor="white"
        collapsed={isMobile ? true : collapsed}
        collapsedWidth="100%"
        width="190px"
        transitionDuration={400}
      >
        <Menu style={{ paddingTop: 60 }}>
          <MenuItem
            icon={<HomeRoundedIcon style={{ color: '#426CFF' }} />}
            component={<Link to="/patient/home" />}
            onClick={toggleNavbar}
          >
            {navbarDictionary.home}
          </MenuItem>
          <MenuItem
            icon={<CalendarMonthRoundedIcon style={{ color: '#426CFF' }} />}
            component={<Link to="/patient/appointments" />}
            onClick={toggleNavbar}
          >
            {Translation[language].patientDashboard.appointments.myAppointments}
          </MenuItem>
          <MenuItem
            icon={<AddCircleRoundedIcon style={{ color: '#426CFF' }} />}
            component={<Link to="/patient/request-appointment" />}
            onClick={toggleNavbar}
          >
            {Translation[language].patientDashboard.appointments.requestAppointment}
          </MenuItem>
          <MenuItem
            icon={<HealingRoundedIcon style={{ color: '#426CFF' }} />}
            component={<Link to="/patient/treatments" />}
            onClick={toggleNavbar}
          >
            {Translation[language].patientDashboard.treatments.title}
          </MenuItem>
          <MenuItem
            icon={<TuneRoundedIcon style={{ color: '#426CFF' }} />}
            component={<Link to="/patient/profile" />}
            onClick={toggleNavbar}
          >
            {navbarDictionary.profile}
          </MenuItem>
          <MenuItem
            icon={<ExitToAppRoundedIcon style={{ color: '#426CFF' }} />}
            onClick={() => {
              handleLogout();
              toggleNavbar();
            }}
          >
            {navbarDictionary.logout}
          </MenuItem>
        </Menu>
      </Sidebar>
    </div>
  );
};

export default PatientNavbar;
