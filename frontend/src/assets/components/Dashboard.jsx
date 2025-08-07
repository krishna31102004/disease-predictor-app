import React, { useEffect } from "react";
import axios from "axios";
import PatientForm from "./PatientForm.jsx";
import PatientProfile from "./PatientProfile.jsx";
import { useGlobalContext } from "./context.jsx";

axios.defaults.xsrfCookieName = "csrftoken";
axios.defaults.xsrfHeaderName = "X-CSRFToken";
axios.defaults.withCredentials = true;

const Dashboard = () => {
  const {
    handleInputChange,
    formData,
    handleFormSubmit,
    data,
    fetchData,
  } = useGlobalContext();

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="pt-24">
      <PatientForm
        profileData={formData}
        handleInputChange={handleInputChange}
        handleFormSubmit={handleFormSubmit}
        patientData={data}
      />
      <PatientProfile responseData={data} />
    </div>
  );
};

export default Dashboard;
