
import React from "react";

interface AuthTabsProps {
  activeTab: "login" | "signup";
  onChange: (tab: "login" | "signup") => void;
}

const AuthTabs: React.FC<AuthTabsProps> = ({ activeTab, onChange }) => (
  <div className="flex justify-center gap-8 mb-8">
    <button
      onClick={() => onChange("login")}
      className={`text-2xl font-bold transition-all ${
        activeTab === "login"
          ? "text-blue-500 border-b-4 border-orange-400 pb-1"
          : "text-blue-300"
      }`}
    >
      Login
    </button>
    {/* <button
      onClick={() => onChange("signup")}
      className={`text-2xl font-bold transition-all ${
        activeTab === "signup"
          ? "text-blue-500 border-b-4 border-orange-400 pb-1"
          : "text-blue-300"
      }`}
    >
      Sign Up
    </button> */}
  </div>
);

export default AuthTabs;
