const Prediction = ({ prediction }) => {
  const handleProbability = (probability) => {
    const percentage = (probability * 100).toFixed(2);
    return `${percentage}%`;
  };

  const firstDiseaseProbability =
    prediction.length > 0 ? prediction[0].diseases_prob[0] : null;

  const showNotice =
    firstDiseaseProbability !== null && firstDiseaseProbability > 0.3;

  return (
    <>
      <div className="bg-teal-50 h-full mt-1 flex flex-col justify-center rounded-md p-4">
        {prediction.length > 0 &&
          prediction[0].diseases.map((disease, index) => (
            <div
              key={index}
              className="rounded-md m-1 py-1 px-2 bg-sky-100 text-gray-800 flex justify-between items-center"
            >
              <div>{disease}</div>
              <div>{handleProbability(prediction[0].diseases_prob[index])}</div>
            </div>
          ))}
      </div>
      <div className="p-2 bg-violet-100 mt-1 rounded-md uppercase text-sm text-center font-semibold text-gray-700">
        {showNotice ? "Consult a doctor" : "No immediate concern"}
      </div>
    </>
  );
};

export default Prediction;
