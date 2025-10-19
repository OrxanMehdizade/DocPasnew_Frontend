import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import HealingRoundedIcon from "@mui/icons-material/HealingRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
// import AddCircleRoundedIcon from "@mui/icons-material/AddCircleRounded";
import { useNavigate } from "react-router-dom";
import { LanguageContext } from "../../LanguageContext";
import Translation from "../../language.json";
import { useContext } from "react";
import "../../assets/styles/User/Home/NewCard.css";

const PatientNewCards = () => {
  const { language } = useContext(LanguageContext);
  const newCardsDictionary = Translation[language].patientDashboard.appointments;
  const navigate = useNavigate();

  return (
    <>
      <div
        className="home-new-card"
        onClick={() => {
          navigate("/patient/appointments");
        }}
      >
        <CalendarMonthRoundedIcon className="home-card-img" />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
          }}
        >
          <p>{newCardsDictionary.myAppointments}</p>
          {/* <AddCircleRoundedIcon style={{ paddingLeft: 5, color: "white"}} /> 1*/}
        </div>
      </div>
      <div
        className="home-new-card"
        onClick={() => {
          navigate("/patient/treatments");
        }}
      >
        <HealingRoundedIcon className="home-card-img" />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
          }}
        >
          <p>{Translation[language].patientDashboard.treatments.title}</p>
          {/* <AddCircleRoundedIcon style={{ paddingLeft: 5, color: "white" }} /> */}
        </div>
      </div>
      <div
        className="home-new-card"
        onClick={() => {
          navigate("/patient/request-appointment");
        }}
      >
        <FactCheckRoundedIcon className="home-card-img" />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
          }}
        >
          <p>{newCardsDictionary.requestAppointment}</p>
          {/* <AddCircleRoundedIcon style={{ paddingLeft: 5, color: "white" }} /> */}
        </div>
      </div>
    </>
  );
};

export default PatientNewCards;
