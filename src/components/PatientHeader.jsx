import { React, useContext, useEffect, useState } from "react";
import {
  Avatar,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from "@mui/material";
import FlagSelect from "./FlagSelect";
import logo from "../assets/images/logo-small.png";
import { useNavigate } from "react-router-dom";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import "../assets/styles/User/Header.css";
import { LanguageContext } from "../LanguageContext";
import Translation from "../language.json";
import { logoutFetch } from "../store/fetchs/authActions";
import { useDispatch } from "react-redux";

let PatientHeader = ({ toggleNavbar }) => {
  const { language } = useContext(LanguageContext);
  let headerDictionary = Translation[language].header;
  let username = localStorage.getItem("fullName");
  let profileImg = localStorage.getItem("profileImgUrl");
  console.log("PatientHeader Debug - username:", username);
  console.log("PatientHeader Debug - profileImg from localStorage:", profileImg);
  if (!profileImg) {
    const nameForAvatar = username || "User";
    profileImg = `https://ui-avatars.com/api/?name=${encodeURIComponent(nameForAvatar)}&background=426CFF&color=fff&size=120`;
    console.log("PatientHeader Debug - generated fallback avatar:", profileImg);
  }
  console.log("PatientHeader Debug - final profileImg:", profileImg);
  let navigate = useNavigate();
  const dispatch = useDispatch();
  const [anchorElUser, setAnchorElUser] = useState(null);

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };
  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };
  return (
    <div className="header-container">
      <div className="header-left-side">
        <img
          className="header-logo"
          src={logo}
          alt="logo"
          onClick={() => navigate("/patient/home")}
        />
        <p>
          {headerDictionary.hello}, <strong>{username}</strong> 👋
        </p>
        <MenuRoundedIcon className="header-menu-icon" onClick={toggleNavbar} />
      </div>
      <div className="header-right-side">
        <FlagSelect />
        <Box sx={{ flexGrow: 0 }} className="header-profile-box">
          <Tooltip title="Open settings">
            <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
              <Avatar 
                alt={username} 
                src={profileImg}
                sx={{ 
                  width: 40, 
                  height: 40,
                  opacity: 1,
                  display: 'block',
                  visibility: 'visible'
                }}
                onError={(e) => {
                  console.log("PatientHeader - Avatar failed to load:", profileImg);
                  console.log("PatientHeader - Avatar error:", e);
                }}
                onLoad={() => console.log("PatientHeader - Avatar loaded successfully:", profileImg)}
              />
            </IconButton>
          </Tooltip>
          <Menu
            sx={{ mt: "45px" }}
            anchorEl={anchorElUser}
            anchorOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            keepMounted
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            open={Boolean(anchorElUser)}
            onClose={handleCloseUserMenu}
          >
            <MenuItem
              key={headerDictionary.profile}
              onClick={() => {
                navigate("/patient/profile");
              }}
            >
              <Typography textAlign="center">
                {headerDictionary.profile}
              </Typography>
            </MenuItem>
            <MenuItem
              key={headerDictionary.logout}
              onClick={() => {
                dispatch(logoutFetch());
              }}
            >
              <Typography textAlign="center">
                {headerDictionary.logout}
              </Typography>
            </MenuItem>
          </Menu>
        </Box>
      </div>
    </div>
  );
};

export default PatientHeader;
