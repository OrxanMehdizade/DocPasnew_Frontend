import Translation from "../../language.json";
import { useContext, useEffect } from "react";
import { LanguageContext } from "../../LanguageContext";
import { useDispatch, useSelector } from "react-redux";
import "../../assets/styles/User/Home/GeneralStatistics.css";

const PatientGeneralStatistics = () => {
  const { language } = useContext(LanguageContext);
  const generalStatisticsDictionary = Translation[language].patientDashboard.statistics;
  const dispatch = useDispatch();

  // Get real data from Redux store
  const { treatments } = useSelector((state) => state.treatment);
  const { appointmentRequests } = useSelector((state) => state.appointmentRequest);

  // Calculate statistics from real data
  const patientStatistics = {
    totalAppointments: appointmentRequests?.length || 0,
    totalTreatments: treatments?.length || 0,
    completedTreatments: treatments?.filter(t => t.status === "Completed")?.length || 0
  };

  return (
    <>
      <h4 className="home-general-statistics-header">
        {generalStatisticsDictionary.title}
      </h4>
      <div className="home-general-statistics-body">
        <div>
          <div>{generalStatisticsDictionary.myAppointments}</div>
          <div style={{ color: "#426CFF ", fontSize: 40 }}>
            {patientStatistics.totalAppointments}
          </div>
        </div>
        <div className="home-general-statistics-middle-div">
          <div>{generalStatisticsDictionary.totalTreatments}</div>
          <div style={{ color: "#4DE7E7", fontSize: 40 }}>
            {patientStatistics.totalTreatments}
          </div>
        </div>
        <div>
          <div>{generalStatisticsDictionary.completed}</div>
          <div style={{ color: "#44E89B", fontSize: 40 }}>
            {patientStatistics.completedTreatments}
          </div>
        </div>
      </div>
    </>
  );
};

export default PatientGeneralStatistics;
