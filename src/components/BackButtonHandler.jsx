import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { App } from "@capacitor/app";

// Routes where back button should exit the app
const EXIT_ROUTES = ["/dashboard", "/auth"];

export default function BackButtonHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handler = App.addListener("backButton", ({ canGoBack }) => {
      if (EXIT_ROUTES.includes(location.pathname)) {
        // On root/dashboard, pressing back exits the app
        App.exitApp();
      } else if (canGoBack) {
        navigate(-1);
      } else {
        navigate("/dashboard");
      }
    });

    return () => {
      handler.then((h) => h.remove());
    };
  }, [location.pathname, navigate]);

  return null;
}
