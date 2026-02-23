import React, { useState } from "react";
import AuthTabs from "../Components/AuthTabs";
import Login from "../Components/Login";
// import Signup from "../Components/Signup";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Contexts/AuthContext";  

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const {login} = useAuth();
  // const {signup} = useAuth();

  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");

  const [loginData, setLoginData] = useState({ email: "", password: "" });
  // const [signupData, setSignupData] = useState({
  //   firstName: "",
  //   lastName: "",
  //   email: "",
  //   password: "",
  //   confirmPassword: "",
  // });

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setLoginData({ ...loginData, [e.target.name]: e.target.value });

  // const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement>) =>
  //   setSignupData({ ...signupData, [e.target.name]: e.target.value });

  const handleLoginSubmit = async () => {
    try {
      await login(loginData.email, loginData.password);
      navigate('/');
    } 
    catch (error) {
      console.error("Erreur de connexion :", error);
      alert("Identifiants incorrects ou erreur serveur.");
    }
  };

  // const handleSignupSubmit = () => {
  //   try {
  //     signup(signupData.firstName, signupData.lastName, signupData.email, signupData.password);
  //     navigate('/');
  //   } 
  //   catch (error) {
  //     console.error("Erreur de connexion :", error);
  //     alert("Identifiants incorrects ou erreur serveur.");
  //   };
  // }

  return (
    <div className="flex-grow bg-gradient-to-br flex items-center justify-center p-4">
      <div className="bg-blue-50 rounded-3xl shadow-2xl w-full max-w-md p-8 border-4 border-blue-400">
        <AuthTabs activeTab={activeTab} onChange={setActiveTab} />

        {/* {activeTab === "login" ? (
          <Login
            data={loginData}
            onChange={handleLoginChange}
            onSubmit={handleLoginSubmit}
          />
        ) : (
          <Signup
            data={signupData}
            onChange={handleSignupChange}
            onSubmit={handleSignupSubmit}
            label={"Sign Up"}
          />
        )} */}
        <Login
            data={loginData}
            onChange={handleLoginChange}
            onSubmit={handleLoginSubmit}
          />
      </div>
    </div>
  );
};

export default AuthPage;
