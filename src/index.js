import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter } from "react-router-dom";
import store from "./store/store";
import { Provider } from "react-redux";
import "pace-js/themes/blue/pace-theme-minimal.css"; // Import the desired theme
import pace from "pace-js";
import { LanguageProvider } from "./LanguageContext";
import { LoadingProvider } from "./LoadingContext";
import LoadingSpinner from "./LoadingSpinner";
import "./assets/styles/index.css";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

// Configure Pace.js if necessary
window.paceOptions = {
  ajax: true, // Monitor AJAX requests
  document: true, // Monitor document loading
  eventLag: false, // Disable event lag monitoring
};

// Start Pace.js
pace.start();

// Create a theme instance with all required properties
const theme = createTheme({
  palette: {
    primary: {
      main: '#426CFF',
    },
    secondary: {
      main: '#f50057',
    },
    text: {
      primary: '#000000',
      secondary: '#666666',
    },
    background: {
      default: '#ffffff',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <LanguageProvider>
            <LoadingProvider>
              <App />
              <LoadingSpinner />
            </LoadingProvider>
          </LanguageProvider>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
