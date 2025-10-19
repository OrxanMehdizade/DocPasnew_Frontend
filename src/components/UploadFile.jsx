import { Button } from "@mui/material";
import React from "react";
import { toast } from "react-toastify";

const UploadFile = ({ setImageUrl, content, className = "" }) => {
  const preset_key = "crm_upload";
  const cloud_name = "dqizuo5rl";

  const handleFile = async (event) => {
    const file = event.target.files[0];
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", preset_key);
    // Use Cloudinary's auto resource type so PDFs and images both work
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud_name}/auto/upload`, {
      method: "POST",
      body: formData,
    });
    console.log(response);
    if (response.ok) {
      const data = await response.json();
      const imageURL = data.secure_url;
      setImageUrl(imageURL);
      console.log(imageURL);
      toast.success("File uploaded successfully");
    } else {
      toast.error(response.statusText);
    }
  };

  return (
    <Button
      variant="contained"
      component="label"
      className={`${className} app-theme-color`}
    >
      {content}
      <input type="file" hidden accept=".pdf,image/*" onChange={handleFile} />
    </Button>
  );
};

export default UploadFile;
