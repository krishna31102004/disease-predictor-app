import React from "react";
import {
  TextField,
  Button,
  Container,
  Grid,
  InputLabel,
  Divider,
  MenuItem,
  Select,
  FormControl,
} from "@mui/material";

const PatientForm = ({
  profileData,
  handleInputChange,
  handleFormSubmit,
  patientData,
}) => {
  if (!patientData.new_patient) return null;

  return (
    <div className="my-5 flex flex-col justify-center">
      <div className="flex justify-center">
        <h2 className="m-2 heading p-6 w-4/5 text-3xl text-gray-700 font-bold text-center">
          Empowering Your Health Journey
        </h2>
      </div>
      <Container>
        <form onSubmit={handleFormSubmit}>
          <Grid container spacing={2}>
            {/* Age */}
            <Grid item xs={12} sm={6}>
              <TextField
                required
                name="age"
                label="Age"
                variant="outlined"
                fullWidth
                type="number"
                value={profileData.age}
                onChange={handleInputChange}
              />
            </Grid>

            {/* Sex */}
            <Grid item xs={12} sm={6}>
              <FormControl variant="outlined" fullWidth required>
                <InputLabel id="sex-label">Sex</InputLabel>
                <Select
                  name="sex"
                  labelId="sex-label"
                  value={profileData.sex}
                  onChange={handleInputChange}
                  label="Sex"
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Others">Others</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* First Name */}
            <Grid item xs={12} sm={6}>
              <TextField
                required
                type="text"
                name="first_name"
                label="First Name"
                variant="outlined"
                fullWidth
                value={profileData.first_name}
                onChange={handleInputChange}
              />
            </Grid>

            {/* Last Name */}
            <Grid item xs={12} sm={6}>
              <TextField
                required
                name="last_name"
                label="Last Name"
                variant="outlined"
                fullWidth
                type="text"
                value={profileData.last_name}
                onChange={handleInputChange}
              />
            </Grid>

            {/* DOB Header */}
            <Grid item xs={12}>
              <InputLabel sx={{ fontSize: "1.05rem", pl: "8px" }}>
                Date of Birth
              </InputLabel>
              <Divider sx={{ my: 0.5 }} />
            </Grid>

            {/* DOB: Day, Month, Year */}
            <Grid item xs={4}>
              <TextField
                name="dob_day"
                type="text"
                label="Day"
                variant="outlined"
                fullWidth
                value={profileData.dob_day}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                name="dob_month"
                label="Month"
                variant="outlined"
                fullWidth
                value={profileData.dob_month}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                name="dob_year"
                label="Year"
                variant="outlined"
                fullWidth
                value={profileData.dob_year}
                onChange={handleInputChange}
              />
            </Grid>

            {/* Height and Weight */}
            <Grid item xs={12} sm={6}>
              <TextField
                name="height"
                label="Height"
                variant="outlined"
                fullWidth
                type="number"
                value={profileData.height}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="weight"
                label="Weight"
                variant="outlined"
                fullWidth
                type="number"
                value={profileData.weight}
                onChange={handleInputChange}
              />
            </Grid>

            {/* Current Medications */}
            <Grid item xs={12}>
              <TextField
                name="current_med"
                label="Current Medications (separated by commas)"
                variant="outlined"
                type="text"
                fullWidth
                multiline
                rows={4}
                value={profileData.current_med}
                onChange={handleInputChange}
              />
            </Grid>

            {/* Medical History */}
            <Grid item xs={12}>
              <TextField
                name="medical_history"
                label="Medical History (separated by commas)"
                variant="outlined"
                fullWidth
                type="text"
                multiline
                rows={4}
                value={profileData.medical_history}
                onChange={handleInputChange}
              />
            </Grid>

            {/* Exercise */}
            <Grid item xs={6}>
              <FormControl variant="outlined" fullWidth>
                <InputLabel id="exercise-label">Exercise</InputLabel>
                <Select
                  labelId="exercise-label"
                  name="exercise"
                  value={profileData.exercise}
                  onChange={handleInputChange}
                  label="Exercise"
                >
                  <MenuItem value="Yoga">Yoga</MenuItem>
                  <MenuItem value="Mild">Mild - Walks, Jogs</MenuItem>
                  <MenuItem value="Heavy">Heavy - Running, Lifting</MenuItem>
                  <MenuItem value="No">No Exercise</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Diet */}
            <Grid item xs={6}>
              <FormControl variant="outlined" fullWidth>
                <InputLabel id="diet-label">Diet</InputLabel>
                <Select
                  labelId="diet-label"
                  name="diet"
                  value={profileData.diet}
                  onChange={handleInputChange}
                  label="Diet"
                >
                  <MenuItem value="Vegan">Vegan</MenuItem>
                  <MenuItem value="Vegetarian">Vegetarian</MenuItem>
                  <MenuItem value="Non-Vegetarian">Non-Vegetarian</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Alcohol Consumption */}
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel id="alcohol-label">Alcohol Consumption</InputLabel>
                <Select
                  required
                  name="alcohol_cons"
                  labelId="alcohol-label"
                  id="alcohol-cons"
                  value={profileData.alcohol_cons}
                  label="Alcohol Consumption"
                  onChange={handleInputChange}
                >
                  <MenuItem value="No">No</MenuItem>
                  <MenuItem value="Mild">Mild</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Smoking Consumption */}
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel id="smoke-label">Smoking Consumption</InputLabel>
                <Select
                  name="smoke_cons"
                  labelId="smoke-label"
                  id="smoke-cons"
                  value={profileData.smoke_cons}
                  label="Smoking Consumption"
                  onChange={handleInputChange}
                >
                  <MenuItem value="No">No</MenuItem>
                  <MenuItem value="Mild">Mild</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Submit Button */}
          <div className="buttonContainer mt-5 w-full flex justify-center">
            <Button
              type="submit"
              variant="outlined"
              color="primary"
              className="w-1/6 h-12"
            >
              Submit
            </Button>
          </div>
        </form>
      </Container>
    </div>
  );
};

export default PatientForm;
