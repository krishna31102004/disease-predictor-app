import { useEffect, useRef } from "react";
import { jwtDecode } from "jwt-decode";
import { useGlobalContext } from "./context.jsx";

const GoogleSignIn = () => {
  const { email, submitLogin, username, password, submitRegistration } =
    useGlobalContext();

  /** 1️⃣ Handle the JWT Google returns */
  const handleCallback = async (response) => {
    try {
      jwtDecode(response.credential);   // (optional – proves token is a JWT)

      const res = await fetch("http://127.0.0.1:8000/verify_google_token/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: response.credential }),
        credentials: "include",
      });
      const data = await res.json();

      if (!data.valid) throw new Error("Token rejected by backend");

      // hydrate refs for your login/registration helpers
      username.current = data.name;
      email.current = data.email;
      password.current = response.credential.slice(0, 8);

      const existsRes = await fetch(
        `http://127.0.0.1:8000/check_email?email=${data.email}`
      ).then((r) => r.json());

      existsRes.email_exists ? submitLogin() : submitRegistration();
    } catch (err) {
      console.error(err);
    }
  };

  /** 2️⃣ On mount – load GSI library and render the button */
  useEffect(() => {
    // Inject script only once
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      window.google?.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,   // ← env-based ID
        callback: handleCallback,
      });
      window.google?.accounts.id.renderButton(
        document.getElementById("signInDiv"),
        { theme: "outline", size: "large" }
      );
    };
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
  }, []);

  return <div id="signInDiv" />;
};

export default GoogleSignIn;
