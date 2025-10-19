import React, { useContext, useEffect, useState } from "react";
import { TextField, Button } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { fetchTreatmentById } from "../../store/fetchs/treatmentActions";
import "../../assets/styles/User/ShowTreatment/ShowTreatment.css";
import Translation from "../../language.json";
import { LanguageContext } from "./../../LanguageContext";

const ShowTreatment = () => {
  const { language } = useContext(LanguageContext);
  const showTreatmentDictionary = Translation[language].showTreatment;

  const { id } = useParams();
  const dispatch = useDispatch();
  const treatment = useSelector((state) => state.treatment.treatment);
  const [data, setData] = useState({
    patientName: "",
    serviceName: "",
    diagnoseNames: "",
    medicineNames: "",
    treatmentForms: [],
    documentUrl: "",
  });

  useEffect(() => {
    dispatch(fetchTreatmentById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (treatment) {
      setData({
        patientName: treatment.patientName,
        serviceName: treatment.serviceName || "Not recorded",
        diagnoseNames:
          treatment.diagnoses.map((d) => d.name).join(", ") || "Not recorded",
        medicineNames:
          treatment.medicines.map((m) => m.name).join(", ") || "Not recorded",
        treatmentForms: treatment.treatmentForms || [],
        documentUrl: treatment.documentUrl || "",
      });
    }
  }, [treatment]);

  return (
    <div className="show-treatment-container user-box-shadow">
      <h2>{showTreatmentDictionary.header}</h2>
      <div className="show-treatment-content">
        <div className="show-treatment-info-item">
          <TextField
            label={showTreatmentDictionary.patientNameLabel}
            variant="outlined"
            fullWidth
            size="small"
            value={data.patientName}
            InputProps={{
              readOnly: true,
            }}
          />
        </div>

        <div className="show-treatment-info-item">
          <TextField
            label={showTreatmentDictionary.serviceLabel}
            variant="outlined"
            fullWidth
            size="small"
            value={data.serviceName}
            InputProps={{
              readOnly: true,
            }}
          />
        </div>

        <div className="show-treatment-info-item">
          <TextField
            label={showTreatmentDictionary.diagnosisLabel}
            variant="outlined"
            fullWidth
            size="small"
            value={data.diagnoseNames}
            InputProps={{
              readOnly: true,
            }}
          />
        </div>

        <div className="show-treatment-info-item">
          <TextField
            label={showTreatmentDictionary.medicinesLabel}
            variant="outlined"
            fullWidth
            size="small"
            value={data.medicineNames}
            InputProps={{
              readOnly: true,
            }}
          />
        </div>

        {data.treatmentForms.length > 0 && (
          <div className="show-treatment-info-item">
            <label>{showTreatmentDictionary.treatmentFormsLabel}</label>
            {data.treatmentForms.map((form, index) => (
              <TextField
                key={index}
                label={form.name}
                variant="outlined"
                fullWidth
                multiline
                rows={4}
                value={form.content}
                InputProps={{
                  readOnly: true,
                }}
                style={{ marginBottom: "16px" }}
              />
            ))}
          </div>
        )}

        {data.documentUrl && (
          <div className="show-treatment-info-item">
            <label>{showTreatmentDictionary.documentsLabel}</label>
            {(() => {
              const original = (data.documentUrl || "").trim();
              const normalized = original;
              const alternateUrl = original.includes("/image/upload/")
                ? original.replace("/image/upload/", "/raw/upload/")
                : original.includes("/raw/upload/")
                ? original.replace("/raw/upload/", "/image/upload/")
                : original;

              return (
                <>
                  <div style={{ marginBottom: "8px" }}>
                    <a
                      href={normalized}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ 
                        display: "inline-block",
                        padding: "8px 16px",
                        backgroundColor: "#1976d2",
                        color: "white",
                        textDecoration: "none",
                        borderRadius: "4px",
                        marginRight: "8px"
                      }}
                    >
                      {showTreatmentDictionary.documentLinkText}
                    </a>
                    {alternateUrl !== original && (
                      <a
                        href={alternateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ 
                          display: "inline-block",
                          padding: "8px 16px",
                          backgroundColor: "#9c27b0",
                          color: "white",
                          textDecoration: "none",
                          borderRadius: "4px",
                          marginRight: "8px"
                        }}
                      >
                        Try Alternate Link
                      </a>
                    )}
                    <a
                      href={`${normalized}?fl_attachment=1`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ 
                        display: "inline-block",
                        padding: "8px 16px",
                        backgroundColor: "#4caf50",
                        color: "white",
                        textDecoration: "none",
                        borderRadius: "4px"
                      }}
                    >
                      Download PDF
                    </a>
                  </div>
                  <div style={{ border: "1px solid #e0e0e0", height: 600, backgroundColor: "#f5f5f5" }}>
                    <iframe
                      title="treatment-document-viewer"
                      src={normalized}
                      style={{ width: "100%", height: "100%", border: "0" }}
                      onError={(e) => {
                        console.log("PDF iframe failed, showing fallback");
                        e.target.style.display = "none";
                        e.target.parentElement.innerHTML = `
                          <div style="padding: 20px; text-align: center; color: #666;">
                            <p>PDF preview not available in this browser.</p>
                            <p>Please use the "View Document" or "Download PDF" links above.</p>
                          </div>
                        `;
                      }}
                    />
                  </div>
                </>
              );
            })()}
          </div>
        )}

        <Button
          variant="contained"
          color="primary"
          className="show-treatment-print-button"
        >
          {showTreatmentDictionary.printButton}
        </Button>
      </div>
    </div>
  );
};

export default ShowTreatment;
