import React, { useContext, useEffect, useRef, useMemo } from "react";
import Datepicker from "vanillajs-datepicker/Datepicker";
import az from "vanillajs-datepicker/locales/az";
import ru from "vanillajs-datepicker/locales/ru";
import { LanguageContext } from "../../LanguageContext";
import { useDispatch, useSelector } from "react-redux";
import dayjs from "dayjs";
import {
  fetchAllAppointmentDates,
} from "../../store/fetchs/appointmentActions";
import { getDoctorAppointmentRequestsFetch } from "../../store/fetchs/appointmentRequestActions";
import "vanillajs-datepicker/css/datepicker-bulma.css";
import "vanillajs-datepicker/css/datepicker.css";
import "../../assets/styles/User/Home/HomeCalendar.css";

let HomeCalendar = () => {
  const { language } = useContext(LanguageContext);
  const datepickerRef = useRef(null);
  const datepickerInstance = useRef(null);
  const dispatch = useDispatch();
  const { appointmentRequests } = useSelector(state => state.appointmentRequest);

  useEffect(() => {
    console.log("=== DOCTOR HOME CALENDAR DEBUG ===");
    console.log("Fetching doctor appointment requests...");
    dispatch(getDoctorAppointmentRequestsFetch(1, 100)); // Fetch all doctor's appointment requests
    const today = dayjs().format("YYYY-MM-DD");
    console.log("Today's date:", today);
  }, [dispatch]);

  // Create appointment dates array from appointment requests
  const doctorAppointmentDates = useMemo(() => {
    if (!appointmentRequests) return [];
    console.log("=== DOCTOR CALENDAR APPOINTMENT DATES ===");
    console.log("All appointment requests:", appointmentRequests);
    
    const approvedWithDates = appointmentRequests.filter(request => 
      request.status === "approved" && request.confirmedDate
    );
    
    console.log("Approved appointments with confirmed dates:", approvedWithDates);
    
    const dates = approvedWithDates.map(request => {
      let formattedDate = request.confirmedDate;
      if (formattedDate.includes('/')) {
        // Convert MM/DD/YYYY to YYYY-MM-DD
        const [month, day, year] = formattedDate.split('/');
        formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      } else {
        // Handle ISO datetime format (2025-10-06T00:00:00) -> extract date part
        formattedDate = formattedDate.split('T')[0];
      }
      
      console.log("Appointment date:", formattedDate, "for", request.patientFullName || request.patientName);
      return [formattedDate];
    });
    
    console.log("Final calendar dates:", dates);
    return dates;
  }, [appointmentRequests]);

  useEffect(() => {
    console.log("=== DOCTOR CALENDAR APPOINTMENT DATES ===");
    console.log("All appointment dates:", doctorAppointmentDates);
    console.log("Appointment dates length:", doctorAppointmentDates?.length || 0);
    if (doctorAppointmentDates && doctorAppointmentDates.length > 0) {
      console.log("Detailed appointment dates:");
      doctorAppointmentDates.forEach((dateArray, index) => {
        console.log(`Date ${index}:`, dateArray);
        console.log(`Date ${index} formatted:`, dayjs(dateArray[0]).format("YYYY-MM-DD"));
      });
    }
    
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

          // Check if this date has appointments
          if (doctorAppointmentDates.some(([appointmentDate]) => dayjs(appointmentDate).format("YYYY-MM-DD") === formattedDate)) {
            return {
              content: `<div class="day-with-point">${date.getDate()} <div class="custom-span"></div></div>`,
            };
          }
          return true;
        },
      });

      datepickerRef.current.addEventListener("changeDate", (event) => {
        const selectedDate = dayjs(event.detail.date)
          .format("YYYY-MM-DD");
        console.log("=== DOCTOR CALENDAR DATE CLICKED ===");
        console.log("Raw event detail:", event.detail);
        console.log("Raw date object:", event.detail.date);
        console.log("Formatted selected date:", selectedDate);
        console.log("Available appointment dates:", doctorAppointmentDates);
        
        // Store selected date in localStorage so TodayAppointments can read it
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
  }, [language, doctorAppointmentDates, dispatch]);

  return <div className="home-calendar-container" ref={datepickerRef}></div>;
};

export default HomeCalendar;
