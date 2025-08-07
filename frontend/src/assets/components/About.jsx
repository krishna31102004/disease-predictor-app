import patternImg from "../img/pattern.svg";

const About = () => {
  return (
    <div id="about" className="w-full flex justify-center mt-10">
      <div className="about-container flex flex-col-reverse md:flex-row items-center justify-around w-11/12">
        <div className="hero flex flex-col justify-center md:w-1/2">
          <div className="hero-text text-3xl text-center md:text-left font-bold text-gray-800 mb-4">
            About Medware
          </div>
          <div className="hero-stanza lg:text-lg flex items-center justify-center md:justify-start text-center md:text-left text-gray-700">
            Your one-stop healthcare provider. Our innovative medical tools
            and disease predictor offer personalized insights into your health.
            Convenient doctor consultations and a range of health tools
            are just a click away. Experience the difference in care
            and advanced technologies with Medware.
          </div>
        </div>
        <div className="img-wrapper w-80 mb-5 md:w-1/3">
          <img src={patternImg} alt="hero-pattern" className="block w-full" />
        </div>
      </div>
    </div>
  );
};

export default About;
