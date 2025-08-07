import hero_img from "../img/hero-img.svg";
import Button from "@mui/material/Button";
import { useGlobalContext } from "./context.jsx";

const Hero = () => {
  const { setLoginButtonClicked, setRegistrationToggle } = useGlobalContext();

  return (
    <div className="w-4/5 hero-container pt-10 lg:pt-0 flex flex-col lg:flex-row justify-between items-center mx-auto">
      <div className="hero flex flex-col text-center md:text-left max-w-xl">
        <div className="hero-text text-4xl lg:text-5xl mb-4 md:mb-6 font-bold text-gray-800">
          Your Healthcare, Simplified
        </div>
        <div className="hero-stanza text-lg lg:text-lg mb-6 text-gray-600">
          Experience optimal health with simplified solutions, just a click away!
        </div>
        <div className="hero-btn-container flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
          <Button
            variant="outlined"
            color="primary"
            className="hover:scale-105 w-28 h-12 transition-all"
            onClick={() => {
              setRegistrationToggle(true);
              setLoginButtonClicked(true);
            }}
          >
            Join Us!
          </Button>
          <Button
            variant="outlined"
            color="success"
            className="hover:scale-105 h-12 transition-all"
            onClick={() => {
              setLoginButtonClicked(true);
              setRegistrationToggle(false);
            }}
          >
            Already a member?
          </Button>
        </div>
      </div>

      <div className="img-wrapper w-80 sm:w-96 lg:w-1/2 flex justify-center mt-10 lg:mt-0">
        <img src={hero_img} alt="hero-image" className="block w-full" />
      </div>
    </div>
  );
};

export default Hero;
