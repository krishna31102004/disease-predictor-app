import { useGlobalContext } from "./context";
import RegisterForm from "./RegisterForm.jsx";
import LoginForm from "./LoginForm.jsx";
import ModalImg from "../img/modal.svg";

const Modal = () => {
  const { registrationToggle, loginButtonClicked, responseCall } = useGlobalContext();

  if (loginButtonClicked) {
    return (
      <>
        {responseCall && (
          <div className="fixed top-0 left-0 w-screen h-screen z-50 flex flex-col justify-center items-center bg-black bg-opacity-30">
            <div>
              <div className="rounded-full h-20 w-24 animate-bounce bg-teal-300 flex items-center justify-center">
                <div className="w-10 h-10 bg-white rounded-full"></div>
              </div>
              <div className="w-28 h-2 bg-teal-700 rounded-lg mt-2"></div>
            </div>
          </div>
        )}

        <div className="fixed top-0 left-0 w-screen h-screen flex justify-center items-center bg-black bg-opacity-40 z-40">
          <div className="flex justify-center items-center w-80 sm:w-[30rem] bg-white rounded-lg p-6 relative z-50">
            <figure className="hidden xl:block w-80 mr-4">
              <img src={ModalImg} alt="Modal" className="w-full" />
            </figure>
            {registrationToggle ? <RegisterForm /> : <LoginForm />}
          </div>
        </div>
      </>
    );
  }

  return null;
};

export default Modal;
