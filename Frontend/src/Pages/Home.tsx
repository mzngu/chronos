import { useState, useEffect } from "react";
import BigButton from "../Components/ui/BigButton";
import { User } from "lucide-react";
import { Users } from "lucide-react";
import { ChartBar } from "lucide-react";
import { Clock } from "lucide-react";

import { useAuth } from "../Contexts/AuthContext";
import { useNavigate } from "react-router";
import Clocks from "../services/Clock";
import UserInstance from "../services/User";

import EmployeeKPI from "../Components/EmployeeKPI";

const Home: React.FC = () => {
  const { userData, refreshStatus } = useAuth();
  const navigate = useNavigate();
  const [hasClockedIn, setHasClockedIn] = useState<boolean | null>(null);
  const [hasClockedOut, setHasClockedOut] = useState<boolean | null>(null);
  const [clockMessage, setClockMessage] = useState<string>("Start Shift");
  const [clockBtnColor, setClockBtnColor] = useState<string>(
    "oklch(62.3% 0.214 259.815)"
  );
  // KPI
  const [userDataKPI, setUserDataKPI] = useState(null);

  useEffect(() => {
    const fetchKPI = async () => {
      if (userData?.id) {
        const date = new Date();
        const startDate = new Date(date.getFullYear(), date.getMonth(), 1); // start of month
        const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0); // end of month

        const res = await UserInstance.getUserKPI(
          userData.id,
          startDate,
          endDate
        );

        if (res?.data?.length > 0) {
          setUserDataKPI({
            ...res.data[0],
            start_date: startDate,
            end_date: endDate,
          });
        }
      }
    };
    fetchKPI();
  }, [userData]);

  const fetchClockStatus = async () => {
    if (!userData?.id) return;
    try {
      const result = await Clocks.get_clock_in(userData.id);
      setHasClockedIn(result);
      const result1 = await Clocks.get_clock_out(userData.id);
      setHasClockedOut(result1);

      if (result === false && result1 === false) {
        //il a pas encore clock in
        setClockMessage("Start Shift");
        setClockBtnColor("#4f46e5"); // Indigo-600
      } else if (result === true && result1 === false) {
        // il a clock in
        setClockMessage("End Shift");
        setClockBtnColor("#f97316"); // Orange-500
      } else if (result === true && result1 === true) {
        // il a clock in et clock out
        setClockMessage("See you tomorrow");
        setClockBtnColor("#10b981"); // Emerald-500
      }
    } catch (error) {
      throw error;
    }
  };

  useEffect(() => {
    fetchClockStatus();
  }, [userData?.id]);

  const clock_in_out_handler = async () => {
    try {
      if (hasClockedIn && hasClockedOut === false) {
        //il a clock in mais pas encore clock out :
        if (confirm("confirm end of work ?")) {
          const res = await Clocks.clock_out(userData.id); //donc il clock out
          if (res.success) {
            await refreshStatus(false);
            setClockMessage("See you tomorrow");
            setClockBtnColor("#10b981");
          } else {
            alert(res.message);
          }
        }
      }
      if (hasClockedIn === false && hasClockedOut === false) {
        // il a pas encore clock in :
        const res = await Clocks.clock_in(userData.id); //donc il clock in
        if (res.success) {
          await refreshStatus(true);
          setClockMessage("End Shift");
          setClockBtnColor("#f97316");
        } else {
          alert(res.message);
        }
      }

      await fetchClockStatus(); // recharger le statut
      //si il a clock in et clock out, ne rien faire
    } catch (error: any) {
      alert("error");
    }
  };

  return (
    <div className="flex-grow p-8 flex flex-col items-center bg-gray-50/50 min-h-full">
      <div className="w-full max-w-6xl space-y-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            Hello, <span className="text-blue-600 font-extrabold">{userData.first_name || 'Employee'}</span>
          </h1>
          <p className="text-gray-500 mt-2 text-lg">
            Welcome to your dashboard. Here is what's happening today.
          </p>
        </div>

        {userData.role === "admin" || userData.role === "manager" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            <BigButton
              onClick={() => navigate("/employee-list")}
              label="Manager Center"
              icon={User}
              color="#3b82f6" // Blue-500
            />
            <BigButton
              onClick={() => navigate("/team-list")}
              label="Team Overview"
              icon={Users}
              color="#8b5cf6" // Violet-500
            />
            <BigButton
              onClick={() => navigate('general-stats')}
              label="Analytics"
              icon={ChartBar}
              color="#06b6d4" // Cyan-500
            />
            <BigButton
              onClick={clock_in_out_handler}
              label={clockMessage}
              disposition="row"
              icon={Clock}
              color={clockBtnColor}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 h-full flex flex-col justify-center">
                <h2 className="text-xl font-semibold mb-6 text-gray-800">Quick Actions</h2>
                <BigButton
                  onClick={clock_in_out_handler}
                  label={clockMessage}
                  disposition="col"
                  icon={Clock}
                  color={clockBtnColor}
                  style={{ height: '100%', minHeight: '200px' }}
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                {userDataKPI ? (
                  <div>
                    <h2 className="text-xl font-semibold mb-6 text-gray-800">Monthly Performance</h2>
                    <EmployeeKPI data={userDataKPI} onDateChange={() => { }} simple />
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-64 text-gray-400 animate-pulse">
                    Loading statistics...
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
