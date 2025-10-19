import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfileData } from '../../store/fetchs/profileActions';
import AppointmentOptions from './AppointmentOptions';
import ProfileInfo from './ProfileInfo';
import TreatmentOptions from './TreatmentOptions';
import WorkingHoursManager from './WorkingHoursManager';
import '../../assets/styles/User/Profile/Profile.css';

const Profile = () => {
  const dispatch = useDispatch();
  const profileData = useSelector((state) => state.profile.profile);

  useEffect(() => {
    // Check authentication status
    const accessToken = localStorage.getItem("accessToken");
    const userType = localStorage.getItem("userType");
    const email = localStorage.getItem("email");
    
    console.log("=== Authentication Debug Info ===");
    console.log("Access Token:", accessToken ? "Present" : "Missing");
    console.log("User Type:", userType);
    console.log("Email:", email);
    console.log("================================");
    
    if (!accessToken) {
      console.error("No access token found! User needs to log in.");
      return;
    }
    
    console.log("Dispatching fetchProfileData...");
    dispatch(fetchProfileData());
  }, [dispatch]);

  // Check if user is a doctor (has hospital info or specialization that's not "Patient")
  const isDoctor = profileData && (
    (profileData.hospitalName && profileData.hospitalName !== "N/A") ||
    (profileData.specialization && profileData.specialization !== "Patient")
  );

  // Debug logging
  console.log("Profile Data:", profileData);
  console.log("Is Doctor:", isDoctor);
  console.log("Hospital Name:", profileData?.hospitalName);
  console.log("Specialization:", profileData?.specialization);
  
  // Additional debugging for working hours
  if (profileData) {
    console.log("=== Full Profile Data ===");
    console.log(JSON.stringify(profileData, null, 2));
    console.log("=== Working Hours Debug ===");
    // Use camelCase field names as returned by backend
    console.log("Monday:", profileData.mondayStart, "-", profileData.mondayEnd);
    console.log("Tuesday:", profileData.tuesdayStart, "-", profileData.tuesdayEnd);
    console.log("Wednesday:", profileData.wednesdayStart, "-", profileData.wednesdayEnd);
    console.log("Thursday:", profileData.thursdayStart, "-", profileData.thursdayEnd);
    console.log("Friday:", profileData.fridayStart, "-", profileData.fridayEnd);
    console.log("Saturday:", profileData.saturdayStart, "-", profileData.saturdayEnd);
    console.log("Sunday:", profileData.sundayStart, "-", profileData.sundayEnd);
  }

  return (
    <div className="user-profile-container user-box-shadow">
      <div className="user-profile-info">
        <ProfileInfo />
      </div>
      {/* Temporary: Show WorkingHoursManager for all users for testing */}
      <div className="user-profile-working-hours">
        <WorkingHoursManager />
      </div>
      
      {/* Original conditional rendering - uncomment when testing is done */}
      {/* {isDoctor && (
        <div className="user-profile-working-hours">
          <WorkingHoursManager />
        </div>
      )} */}
      <div className="user-profile-appointment-options">
        <AppointmentOptions />
      </div>
      <div className="user-profile-treatment-options">
        <TreatmentOptions />
      </div>
    </div>
  );
};

export default Profile;
