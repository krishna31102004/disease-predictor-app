import { useRef, useState, useEffect } from "react";
import Button from "@mui/material/Button";
import SymptomSearch from "./searchSymptoms";
import { useGlobalContext } from "./context.jsx";
import cancelIcon from "../img/cross icon.svg";
import axios from "axios";
import Prediction from "./Prediction.jsx";
import dpImg from "../img/dp-image.svg";

const DpWindow = () => {
  // Global state from the context
  let { options } = useGlobalContext();

  // Refs to hold mutable values without causing re-renders
  const index = useRef(null);
  const allSymptomsString = useRef(null);

  // State hooks for component data
  const [symptoms, setSymptoms] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [copySymptoms, setCopySymptoms] = useState([]);
  const [allSymptoms, setAllSymptoms] = useState(
    Array(options.length + 1).fill("0")
  );
  const [selectedSymptom, setSelectedSymptom] = useState(null);
  const [message, setMessage] = useState(null); // State for temporary message display

  // Check if a symptom is already in the list
  const isDuplicate = (symptom) => symptoms.includes(symptom);

  // Handler to add a new symptom
  const handleAddSymptom = (event) => {
    setMessage(null); // Clear previous messages
    if (selectedSymptom && !isDuplicate(selectedSymptom)) {
      index.current = options.indexOf(selectedSymptom) + 1;
      setSelectedSymptom(null);
      addSymptom(selectedSymptom);
    } else if (isDuplicate(selectedSymptom)) {
      setMessage("This symptom has already been added!");
    } else {
      setMessage("Choose a valid symptom");
    }
  };

  // Handler to trigger the prediction API call
  const handleClick = () => {
    if (symptoms.length !== 0) {
      setCopySymptoms(allSymptoms);
    }
  };

  // Handler to clear all symptoms and reset the state
  const clearSymptoms = () => {
    setSymptoms([]);
    setAllSymptoms(Array(options.length + 1).fill("0"));
    setPrediction(false);
    setMessage(null);
  };

  // Function to add a symptom to the list
  const addSymptom = (symptom) => {
    if (!symptom) return;
    if (!isDuplicate(symptom)) {
      setSymptoms((prevSymptoms) => [...prevSymptoms, symptom]);
    }
  };

  // Function to remove a symptom from the list
  const removeSymptom = (symptom) => {
    setSymptoms((prevSymptoms) => prevSymptoms.filter((s) => s !== symptom));
    const symptomIndex = options.indexOf(symptom) + 1;
    setAllSymptoms((prevAllSymptoms) => {
      const newAllSymptoms = [...prevAllSymptoms];
      newAllSymptoms[symptomIndex] = "0";
      return newAllSymptoms;
    });
    // Check if symptoms will become empty after removal
    if (symptoms.length === 1) {
      setPrediction(false);
    }
  };

  // Effect hook to update the allSymptoms array when a new symptom is added
  useEffect(() => {
    if (index.current !== null) {
      const newSymptomsArray = [...allSymptoms];
      newSymptomsArray[index.current] = "1";
      setAllSymptoms(newSymptomsArray);
    }
  }, [index.current]);

  // Effect hook to call the prediction API when new symptoms are copied
  useEffect(() => {
    if (copySymptoms.length > 0) {
      allSymptomsString.current = allSymptoms.join("");
      axios
        .get(`http://127.0.0.1:8000/prediction/${allSymptomsString.current}`)
        .then((response) => {
          if (symptoms.length !== 0) {
            setPrediction(response.data);
          }
        })
        .catch((error) => {
          console.error("Error fetching prediction:", error);
        });
    }
  }, [copySymptoms]);

  return (
    <div className="dpWindow w-full flex items-center flex-col justify-center py-5">
      <div className="bttns-container flex w-2/3 xl:w-1/2 justify-center py-2 relative">
        <SymptomSearch
          handleAddSymptom={handleAddSymptom}
          selectedSymptom={selectedSymptom}
          setSelectedSymptom={setSelectedSymptom}
        />
        {message && (
          <div className="absolute -bottom-5 text-red-500 text-sm">
            {message}
          </div>
        )}
      </div>

      <div className="symptoms w-5/6 flex justify-center gap-10 mt-5 flex-wrap md:flex-nowrap">
        <div className="w-full md:w-4/5 lg:w-1/2 overflow-y-scroll max-h-96 rounded-lg bg-gray-50 border p-4">
          <div className="w-full h-full flex flex-col justify-between">
            <h2 className="w-full text-xl lg:text-2xl xl:text-3xl font-semibold mb-4">
              Your Symptoms
            </h2>
            <div className="flex flex-wrap w-full">
              {symptoms.length === 0 ? (
                <div className="text-gray-500 italic flex justify-center w-full my-10">
                  Add your first symptom
                </div>
              ) : (
                symptoms.map((symptom) => (
                  <div
                    key={symptom}
                    className="added-symptom p-2 m-1.5 flex rounded-full bg-green-200 text-green-800 text-sm items-center"
                  >
                    <div className="mr-2">{symptom}</div>
                    <button onClick={() => removeSymptom(symptom)}>
                      <img src={cancelIcon} alt="" className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="btn-container w-full flex gap-2 px-2 mt-4">
              <Button
                variant="outlined"
                color="primary"
                onClick={handleClick}
                className="w-1/2 md:w-1/3 h-11"
              >
                Predict
              </Button>
              <Button
                variant="outlined"
                color="error"
                className="w-1/2 md:w-1/3 h-11"
                onClick={clearSymptoms}
              >
                Clear Symptoms
              </Button>
            </div>
          </div>
        </div>

        <div className="w-full md:w-4/5 lg:w-1/3 p-2 flex flex-col rounded-lg bg-sky-50 border max-h-96 overflow-y-auto">
          <h2 className="text-xl lg:text-2xl xl:text-3xl font-semibold mb-4">
            Prediction
          </h2>
          {prediction ? (
            <Prediction prediction={prediction} />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500 italic">
              No prediction
            </div>
          )}
        </div>
      </div>

      <section className="w-full flex justify-center sm:px-8 md:px-12 mt-10">
        <div className="hero flex flex-col justify-center sm:w-5/6 md:w-2/3 lg:w-1/2 p-4">
          <div className="hero-text text-3xl lg:text-4xl mb-5 font-bold text-gray-800">
            About our Disease Predictor
          </div>
          <div className="text-base xl:text-lg flex items-center text-gray-600">
            Introducing our advanced disease predictor, a powerful tool designed
            to simplify healthcare for you. Built upon cutting-edge machine
            learning technology and trained on extensive medical data, our
            predictor provides accurate predictions and analysis of potential
            diseases. With a user-friendly interface and easy-to-understand
            results, you can gain valuable insights into potential health risks
            and take proactive measures to safeguard your well-being.
          </div>
        </div>
        <div className="img-wrapper w-1/2 flex justify-center items-center p-4 hidden md:flex">
          <img src={dpImg} alt="hero-image" className="block w-4/5" />
        </div>
      </section>
    </div>
  );
};

export default DpWindow;
