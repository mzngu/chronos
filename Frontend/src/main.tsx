import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

//ctx
import { UserProvider } from "./Contexts/UserContext";
import { AuthProvider } from "./Contexts/AuthContext";
import { TeamProvider } from "./Contexts/TeamContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthProvider>
      <UserProvider>
        <TeamProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </TeamProvider>
      </UserProvider>
    </AuthProvider>
  </React.StrictMode>
);
