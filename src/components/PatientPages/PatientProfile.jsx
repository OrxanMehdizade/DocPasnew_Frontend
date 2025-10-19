import React, { useState, useContext, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Avatar,
  Divider,
  TextField,
  Box,
  CircularProgress,
  Alert,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import { LanguageContext } from "../../LanguageContext";
import Translation from "../../language.json";
import { fetchProfileData, updateProfileData } from "../../store/fetchs/profileActions";
import "../../assets/styles/User/Profile/Profile.css";
import UploadFile from "../UploadFile";

const PatientProfile = () => {
  const { language } = useContext(LanguageContext);
  const profileDictionary = Translation[language].patientDashboard.profile;
  const dispatch = useDispatch();
  
  const { profile, loading, error } = useSelector((state) => state.profile);

  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    fatherName: "",
    emergencyContact: "",
    bloodType: "",
    allergies: "",
    medicalConditions: ""
  });

  const [editedData, setEditedData] = useState(profileData);
  const [imageUrl, setImageUrl] = useState("");
  const [originalImageUrl, setOriginalImageUrl] = useState("");

  // Initialize image from localStorage so it matches navbar immediately
  useEffect(() => {
    const storedImg = localStorage.getItem("profileImgUrl");
    if (storedImg) {
      setImageUrl(storedImg);
      setOriginalImageUrl(storedImg);
    }
  }, []);

  // Fetch profile data on component mount
  useEffect(() => {
    dispatch(fetchProfileData());
  }, [dispatch]);

  // Update local state when profile data is fetched
  useEffect(() => {
    console.log("Profile data from API:", profile);
    if (profile) {
      const formattedData = {
        fullName: profile.fullName || `${profile.name || ""} ${profile.surname || ""}`.trim(),
        email: profile.email || "",
        phone: profile.phone || profile.phoneNumber || "",
        dateOfBirth: profile.birthDate ? new Date(profile.birthDate).toISOString().split('T')[0] : profile.dateOfBirth || "",
        gender: profile.gender === 0 ? "Male" : profile.gender === 1 ? "Female" : "",
        address: profile.address || "",
        fatherName: profile.fatherName || "",
        emergencyContact: profile.emergencyContact || "",
        bloodType: profile.bloodType || "",
        allergies: profile.allergies || "",
        medicalConditions: profile.medicalConditions || ""
      };
      console.log("Formatted profile data:", formattedData);
      setProfileData(formattedData);
      setEditedData(formattedData);
      if (profile.profileImageUrl) {
        setImageUrl(profile.profileImageUrl);
        setOriginalImageUrl(profile.profileImageUrl);
      } else {
        const storedImg = localStorage.getItem("profileImgUrl");
        if (storedImg) {
          setImageUrl(storedImg);
          setOriginalImageUrl(storedImg);
        }
      }
    } else {
      // Fallback to localStorage data if API doesn't return profile
      const storedFullName = localStorage.getItem("fullName");
      const storedEmail = localStorage.getItem("email");
      
      console.log("Using localStorage fallback:", { storedFullName, storedEmail });
      
      if (storedFullName || storedEmail) {
        const fallbackData = {
          fullName: storedFullName || "",
          email: storedEmail || "",
          phone: "",
          dateOfBirth: "",
          gender: "",
          address: "",
          fatherName: "",
          emergencyContact: "",
          bloodType: "",
          allergies: "",
          medicalConditions: ""
        };
        setProfileData(fallbackData);
        setEditedData(fallbackData);
      }
    }
  }, [profile]);

  const handleEdit = () => {
    setIsEditing(true);
    setEditedData(profileData);
  };

  const handleSave = async () => {
    try {
      // Split full name into name and surname
      const nameParts = editedData.fullName.trim().split(' ');
      const name = nameParts[0] || "";
      const surname = nameParts.slice(1).join(' ') || "";
      
      // Convert date string to proper DateTime format
      let birthDate = null;
      if (editedData.dateOfBirth) {
        try {
          birthDate = new Date(editedData.dateOfBirth).toISOString();
        } catch (error) {
          console.error("Error converting birth date:", error);
        }
      }

      // Convert gender string to number (0=Male, 1=Female)
      let genderValue = null;
      if (editedData.gender) {
        genderValue = editedData.gender.toLowerCase() === 'male' ? 0 : 
                     editedData.gender.toLowerCase() === 'female' ? 1 : null;
      }

      const updateData = {
        name: name,
        surname: surname,
        email: editedData.email,
        workPhone: editedData.phone, // Backend expects workPhone field
        birthDate: birthDate,
        gender: genderValue,
        address: editedData.address,
        fatherName: editedData.fatherName || "",
        profilePictureImageUrl: imageUrl || undefined,
        // Note: emergencyContact, bloodType, allergies, medicalConditions are not in the backend model
        // These would need to be added to the backend if needed
      };
      
      await dispatch(updateProfileData(updateData));
      // After successful save, commit preview to original
      setOriginalImageUrl(imageUrl);
      setProfileData(editedData);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  };

  const handleCancel = () => {
    setEditedData(profileData);
    // Revert preview to original image
    setImageUrl(originalImageUrl);
    setIsEditing(false);
  };

  const handleChange = (field) => (event) => {
    setEditedData({
      ...editedData,
      [field]: event.target.value
    });
  };

  // Show loading spinner while fetching data
  if (loading && !profile) {
    return (
      <div className="user-profile-container">
        <Card className="user-box-shadow" style={{ margin: '20px', padding: '20px' }}>
          <CardContent>
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
              <CircularProgress />
            </Box>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="user-profile-container">
      <Card className="user-box-shadow" style={{ margin: '20px', padding: '20px' }}>
        <CardContent>
          {error && (
            <Alert severity="error" style={{ marginBottom: '20px' }}>
              {error}
            </Alert>
          )}
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h4" component="h1" gutterBottom>
              {profileDictionary.title}
            </Typography>
            {!isEditing ? (
              <Button
                variant="contained"
                startIcon={<EditIcon />}
                onClick={handleEdit}
                className="app-theme-color"
              >
                {profileDictionary.editProfile}
              </Button>
            ) : (
              <Box>
                <Button
                  variant="contained"
                  startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                  onClick={handleSave}
                  disabled={loading}
                  className="app-theme-color"
                  style={{ marginRight: '10px' }}
                >
                  {loading ? profileDictionary.saving : profileDictionary.save}
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={handleCancel}
                >
                  {profileDictionary.cancel}
                </Button>
              </Box>
            )}
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Box display="flex" flexDirection="column" alignItems="center">
                <Avatar
                  sx={{ width: 120, height: 120, mb: 2 }}
                  src={
                    // Always show the current preview first
                    imageUrl ||
                    // Then redux value
                    (profile && profile.profileImageUrl) ||
                    // Then localStorage (used elsewhere like navbar)
                    localStorage.getItem("profileImgUrl") ||
                    // Fallback avatar
                    `https://ui-avatars.com/api/?name=${profileData.fullName}&background=426CFF&color=fff&size=120`
                  }
                />
                <Typography variant="h6">{profileData.fullName}</Typography>
                <Typography variant="body2" color="textSecondary">
                  {profileDictionary.patient}
                </Typography>
                {isEditing && (
                  <Box mt={2}>
                    <UploadFile content={profileDictionary.uploadPhoto || "Upload photo"} setImageUrl={setImageUrl} />
                  </Box>
                )}
              </Box>
            </Grid>

            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>
                {profileDictionary.personalInformation}
              </Typography>
              <Divider style={{ marginBottom: '20px' }} />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.fullName}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      value={editedData.fullName}
                      onChange={handleChange('fullName')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.fullName}</Typography>
                  )}
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.email}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      type="email"
                      value={editedData.email}
                      onChange={handleChange('email')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.email}</Typography>
                  )}
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.fatherName}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      value={editedData.fatherName}
                      onChange={handleChange('fatherName')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.fatherName}</Typography>
                  )}
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.phone}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      value={editedData.phone}
                      onChange={handleChange('phone')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.phone}</Typography>
                  )}
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.dateOfBirth}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      value={editedData.dateOfBirth}
                      onChange={handleChange('dateOfBirth')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.dateOfBirth}</Typography>
                  )}
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.gender}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      value={editedData.gender}
                      onChange={handleChange('gender')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.gender}</Typography>
                  )}
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.bloodType}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      value={editedData.bloodType}
                      onChange={handleChange('bloodType')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.bloodType}</Typography>
                  )}
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.address}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      rows={2}
                      value={editedData.address}
                      onChange={handleChange('address')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.address}</Typography>
                  )}
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.emergencyContact}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      value={editedData.emergencyContact}
                      onChange={handleChange('emergencyContact')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.emergencyContact}</Typography>
                  )}
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.allergies}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      value={editedData.allergies}
                      onChange={handleChange('allergies')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.allergies}</Typography>
                  )}
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>
                    {profileDictionary.medicalConditions}
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      rows={2}
                      value={editedData.medicalConditions}
                      onChange={handleChange('medicalConditions')}
                    />
                  ) : (
                    <Typography variant="body1">{profileData.medicalConditions}</Typography>
                  )}
                </Grid>
                
                {/* Change Password Button */}
                <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    onClick={() => window.location.href = "/patient/change-password"}
                    sx={{ mt: 2 }}
                  >
                    {profileDictionary.changePassword || "Change Password"}
                  </Button>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientProfile;
