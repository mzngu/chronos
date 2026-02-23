import React from "react";
import { LogOut } from "lucide-react";
import { Home } from "lucide-react";
import { useAuth } from "../Contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getColorByLastName } from "../utils/ui";

const Header: React.FC = () => {
  const { logout, userData, currentStatus } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="h-16 flex justify-between items-center min-w-screen bg-white p-6 text-blue-950 drop-shadow-md">
      {/* home button */}
      <button className="cursor-pointer" onClick={() => navigate("/")}>
        <Home size={30} />
      </button>

      <div className="flex justify-end items-center">
        {/* profile pic */}
        <div
          className={`cursor-pointer flex justify-center items-center h-12 w-12 ${getColorByLastName(userData?.last_name)} rounded-full`}
          onClick={() => navigate(`/profile-edit/${userData?.id}`)}
        >
          <p className="font-extrabold text-xl text-neutral-950/50">
            {userData?.last_name?.slice(0, 1).toUpperCase()}
            {userData?.first_name?.slice(0, 1).toUpperCase()}
          </p>
        </div>

        {/* nom prenom */}
        <div className="flex justify-center items-center px-8 h-10 border-r border-neutral-300">
          <p className="capitalize font-extrabold">
            {userData?.first_name} {userData?.last_name}
          </p>
        </div>

        {/* statut */}
        <div className="flex justify-center items-center px-8 h-10 border-r border-neutral-300">
          <div
            className={`h-4 w-4 rounded-full mx-2 ${
              currentStatus === "working" ? "bg-green-500" : "bg-red-500"
            }`}
          ></div>
          <p className="font-extrabold">{currentStatus}</p>
        </div>
        <div className="pl-8">
          <button onClick={logout} className="cursor-pointer">
            <LogOut size={30} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
