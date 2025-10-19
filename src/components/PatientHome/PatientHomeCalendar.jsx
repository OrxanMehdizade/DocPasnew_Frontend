import React, { useContext, useEffect, useRef, useMemo } from "react";
import Datepicker from "vanillajs-datepicker/Datepicker";
import az from "vanillajs-datepicker/locales/az";
import ru from "vanillajs-datepicker/locales/ru";
import { LanguageContext } from "../../LanguageContext";
import { useDispatch, useSelector } from "react-redux";
import { getMyAppointmentRequestsFetch } from "../../store/fetchs/appointmentRequestActions";
import dayjs from "dayjs";
import "vanillajs-datepicker/css/datepicker-bulma.css";
import "vanillajs-datepicker/css/datepicker.css";
import "../../assets/styles/User/Home/HomeCalendar.css";

const PatientHomeCalendar = () => {
  const { language } = useContext(LanguageContext);
  const datepickerRef = useRef(null);
  const datepickerInstance = useRef(null);
  const dispatch = useDispatch();

  // Get real patient appointment data from Redux
  const { appointmentRequests } = useSelector(state => state.appointmentRequest);

  // Extract real appointment dates from approved appointments with confirmed dates
  const patientAppointmentDates = useMemo(() => {
    if (!appointmentRequests) return [];
    
    console.log("=== PATIENT HOME CALENDAR DEBUG ===");
    console.log("All appointment requests:", appointmentRequests);
    
    const approvedWithDates = appointmentRequests.filter(request => 
      request.status === "approved" && request.confirmedDate
    );
    
    console.log("Approved appointments with confirmed dates:", approvedWithDates);
    
    const dates = approvedWithDates.map(request => {
      // Convert date format if needed
      let formattedDate = request.confirmedDate;
      if (formattedDate.includes('/')) {
        // Convert MM/DD/YYYY to YYYY-MM-DD
        const [month, day, year] = formattedDate.split('/');
        formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }
      
      console.log("Appointment date:", formattedDate, "for", request.specialty);
      return [formattedDate];
    });
    
    console.log("Final calendar dates:", dates);
    return dates;
  }, [appointmentRequests]);

  useEffect(() => {
    // Fetch patient appointment requests to get real appointment dates
    console.log("=== FETCHING PATIENT APPOINTMENT REQUESTS ===");
    dispatch(getMyAppointmentRequestsFetch(1, 100)); // Get all requests
  }, [dispatch]);

  useEffect(() => {
    if (datepickerRef.current) {
      Object.assign(Datepicker.locales, az, ru);
      datepickerInstance.current = new Datepicker(datepickerRef.current, {
        autohide: false,
        format: "yyyy-MM-dd",
        inline: true,
        maxView: 1,
        todayHighlight: true,
        language: language,
        beforeShowDay: (date) => {
          const formattedDate = dayjs(date).format("YYYY-MM-DD");

          // Remove the .add(1, 'day') - this was causing the date offset bug
          if (patientAppointmentDates.some(([appointmentDate]) => dayjs(appointmentDate).format("YYYY-MM-DD") === formattedDate)) {
            return {
              content: `<div class="day-with-point">${date.getDate()} <div class="custom-span"></div></div>`,
            };
          }
          return true;
        },
      });

      datepickerRef.current.addEventListener("changeDate", (event) => {
        const selectedDate = dayjs(event.detail.date).format("YYYY-MM-DD");
        console.log("=== CALENDAR DATE CLICKED ===");
        console.log("Raw event detail:", event.detail);
        console.log("Raw date object:", event.detail.date);
        console.log("Formatted selected date:", selectedDate);
        console.log("Available appointment dates:", patientAppointmentDates);
        
        // Store selected date in localStorage so PatientTodayAppointments can read it
        localStorage.setItem('selectedAppointmentDate', selectedDate);
        console.log("Stored date in localStorage:", selectedDate);
        
        // Dispatch a custom event to notify other components
        const customEvent = new CustomEvent('appointmentDateSelected', {
          detail: { selectedDate }
        });
        window.dispatchEvent(customEvent);
        console.log("Dispatched custom event with date:", selectedDate);
      });
    }

    return () => {
      if (datepickerInstance.current) {
        datepickerInstance.current.destroy();
        datepickerInstance.current = null;
      }
    };
  }, [language, patientAppointmentDates, dispatch]);

  return <div className="home-calendar-container" ref={datepickerRef}></div>;
};

export default PatientHomeCalendar;

