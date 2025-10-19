import React, { useContext } from "react";
import { MuiTelInput } from "mui-tel-input";
import { LanguageContext } from "../LanguageContext";
import Translation from "../language.json";

const PhoneNumber = ({ phone, setPhone, disabled = false, hideLabel = false }) => {
  const { language } = useContext(LanguageContext);

  const handleChange = (newPhone) => {
    if (setPhone) {
      setPhone(newPhone);
    }
  };

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      {!hideLabel && (
        <label htmlFor="phone-input" style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          {Translation[language].phoneNumber}
        </label>
      )}
      <MuiTelInput
        style={{ 
          width: '100%',
          marginTop: 0, 
          marginBottom: 0,
        }}
        id="phone-input"
        fullWidth
        defaultCountry="AZ"
        value={phone}
        onChange={handleChange}
        size="small"
        disabled={disabled}
        sx={{
          '& .MuiInputBase-root': {
            height: '40px',
            minHeight: '40px'
          },
          '& .MuiInputBase-input': {
            height: '40px',
            padding: '8px 14px'
          }
        }}
      />
    </div>
  );
};

export default PhoneNumber;
