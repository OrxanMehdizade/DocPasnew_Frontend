import React, { useState, useEffect, useContext } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Box,
  Pagination,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import { useDispatch, useSelector } from "react-redux";
import Translation from "../../language.json";
import "../../assets/styles/User/Treatment/Treatments.css";
import { LanguageContext } from "../../LanguageContext";
import { fetchPatientTreatments } from "../../store/fetchs/treatmentActions";
import { getLocalizedNames, getLocalizedItemName } from "../../utils/languageUtils";

const PatientTreatments = () => {
  const { language } = useContext(LanguageContext);
  const treatmentsDictionary = Translation[language].patientDashboard.treatments;

  const dispatch = useDispatch();
  const [page, setPage] = useState(1);
  
  const { treatments, loading, error, totalPages } = useSelector((state) => state.treatment);

  useEffect(() => {
    // Fetch patient treatments
    console.log("PatientTreatments: Fetching treatments for page:", page);
    dispatch(fetchPatientTreatments(page, 10));
  }, [dispatch, page]);

  // Debug: Log treatments data when it changes
  useEffect(() => {
    console.log("PatientTreatments: Treatments data changed:", treatments);
    if (treatments && treatments.length > 0) {
      console.log("PatientTreatments: First treatment structure:", treatments[0]);
    }
  }, [treatments]);

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleViewDetails = (id) => {
    console.log("View treatment details:", id);
    // Navigate to treatment details
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "success";
      case "Ongoing":
        return "primary";
      case "Cancelled":
        return "error";
      default:
        return "default";
    }
  };

  // Show loading spinner while fetching data
  if (loading && (!treatments || treatments.length === 0)) {
    return (
      <div className="user-treatment-container user-box-shadow">
        <div className="user-treatment-header">
          <h2>{treatmentsDictionary.title}</h2>
        </div>
        <div className="user-treatment-content">
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress />
          </Box>
        </div>
      </div>
    );
  }

  return (
    <div className="user-treatment-container user-box-shadow">
      <div className="user-treatment-header">
        <h2>{treatmentsDictionary.title}</h2>
      </div>
      <div className="user-treatment-content">
        {error && (
          <Alert severity="error" style={{ marginBottom: '20px' }}>
            {error}
          </Alert>
        )}
        <TableContainer>
          <Table aria-label="patient treatments table">
            <TableHead>
              <TableRow>
                <TableCell className="user-table-header">#</TableCell>
                <TableCell className="user-table-header">{treatmentsDictionary.doctor}</TableCell>
                <TableCell className="user-table-header">{treatmentsDictionary.diagnosis}</TableCell>
                <TableCell className="user-table-header">{treatmentsDictionary.service}</TableCell>
                <TableCell className="user-table-header">{treatmentsDictionary.medicines}</TableCell>
                <TableCell className="user-table-header">{treatmentsDictionary.date}</TableCell>
                <TableCell className="user-table-header">{treatmentsDictionary.status}</TableCell>
                <TableCell className="user-table-header">Documents</TableCell>
                <TableCell className="user-table-header">{treatmentsDictionary.actions}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {treatments && treatments.length > 0 ? (
                treatments.map((treatment, index) => (
                  <TableRow key={treatment.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{treatment.doctorName || "N/A"}</TableCell>
                    <TableCell>
                      <div style={{ maxWidth: '200px', wordWrap: 'break-word' }}>
                        {treatment.diagnoses && treatment.diagnoses.length > 0 
                          ? (() => {
                              console.log("Diagnoses data:", treatment.diagnoses);
                              console.log("Current language:", language);
                              const localizedNames = getLocalizedNames(treatment.diagnoses, language);
                              console.log("Localized diagnoses:", localizedNames);
                              return localizedNames.join(", ");
                            })()
                          : "N/A"}
                      </div>
                    </TableCell>
                    <TableCell>
                      {(() => {
                        console.log("Service data:", treatment.service);
                        console.log("Current language:", language);
                        const localizedName = getLocalizedItemName(treatment.service, language);
                        console.log("Localized service:", localizedName);
                        return localizedName;
                      })()}
                    </TableCell>
                    <TableCell>
                      <div style={{ maxWidth: '200px', wordWrap: 'break-word' }}>
                        {treatment.medicines && treatment.medicines.length > 0 
                          ? (() => {
                              console.log("Medicines data:", treatment.medicines);
                              console.log("Current language:", language);
                              const localizedNames = getLocalizedNames(treatment.medicines, language);
                              console.log("Localized medicines:", localizedNames);
                              return localizedNames.join(", ");
                            })()
                          : "N/A"}
                      </div>
                    </TableCell>
                    <TableCell>{treatment.date || "N/A"}</TableCell>
                    <TableCell>
                      <Chip
                        label={treatment.status || "Unknown"}
                        color={getStatusColor(treatment.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {treatment.documentUrl ? (
                        <a
                          href={treatment.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#1976d2', textDecoration: 'underline' }}
                        >
                          View Document
                        </a>
                      ) : (
                        "N/A"
                      )}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        color="primary"
                        onClick={() => handleViewDetails(treatment.id)}
                        title="View Details"
                      >
                        <InfoIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    {loading ? treatmentsDictionary.loading : treatmentsDictionary.noTreatmentsFound}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
      {totalPages > 1 && (
        <Box
          display="flex"
          justifyContent="center"
          className="pagination-container"
        >
          <Pagination
            count={totalPages || 1}
            page={page}
            onChange={handlePageChange}
            color="primary"
            className="app-theme-color"
          />
        </Box>
      )}
    </div>
  );
};

export default PatientTreatments;
