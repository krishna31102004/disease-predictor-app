import Modal from "./Modal.jsx";
import { useGlobalContext } from "./context.jsx";
import Hero from "./Hero.jsx";
import Services from "./Services.jsx";
import About from "./About.jsx";
import DpWindow from "./dpWindow.jsx";

const Main = () => {
  const { currentUser } = useGlobalContext();

  if (!currentUser) {
    return (
      <main className="flex items-center flex-col min-h-screen px-4 pt-10">
        <Hero />
        <Services />
        <About />
        <Modal />
      </main>
    );
  }

  return (
    <main className="flex items-center flex-col min-h-screen pt-10">
      <DpWindow />
    </main>
  );
};

export default Main;
