import React, { createContext, useContext, useState, useEffect } from "react";
import Auth from "../services/Auth";
import Clock from "../services/Clock";

interface AuthContextType {
  isLoggedIn: boolean | null;
  currentStatus: string;
  userData: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
  };
  login: (email: string, password: string) => Promise<void>;
  signup: (
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshStatus: (isWorking: boolean) => Promise<void>;
  verifyAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isLoggedIn, setisLoggedIn] = useState<boolean | null>(null);
  const [userData, setUserData] = useState({
    id: -1,
    email: "",
    first_name: "",
    last_name: "",
    role: "",
  });
  const [currentStatus, setCurrentStatus] = useState("not working");

  const verifyAuth = async () => {
    try {
      const res = await Auth.checkAuth();
      if (res && res.success) {
        setisLoggedIn(true);
        setUserData(res.data);
        const hasClockIn = await Clock.get_clock_in(res.data.id);
        const hasClockedOut = await Clock.get_clock_out(res.data.id);
        // Si il a clock in mais pas clock out, il bosse
        if (hasClockIn && !hasClockedOut) setCurrentStatus("working");
        else setCurrentStatus("not working");
      } else {
        setisLoggedIn(false);
        setUserData({
          id: -1,
          email: "",
          first_name: "",
          last_name: "",
          role: "",
        });
      }
    } catch (error) {
      setUserData({
        id: -1,
        email: "",
        first_name: "",
        last_name: "",
        role: "",
      });
      setisLoggedIn(false);
    }
  };

  useEffect(() => {
    verifyAuth();
  }, [])

  const refreshStatus = async (isWorking: boolean) => {
    if (isWorking) setCurrentStatus("working");
    else setCurrentStatus("not working");
  };

  const login = async (email: string, password: string) => {
    try {
      const res = await Auth.login(email, password);

      if (res.success) {
        setisLoggedIn(true);
        setUserData(res.data.user);
      } else {
        alert(res.message);
      }
    } catch (error) {
      setUserData({
        id: -1,
        email: "",
        first_name: "",
        last_name: "",
        role: "",
      });
      setisLoggedIn(false);
      throw error;
    }
  };

  const signup = async (
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ) => {
    try {
      const response = await Auth.signup(firstName, lastName, email, password);
      console.log(response);
      const res = await Auth.login(email, password);
      console.log(res.user);
      setisLoggedIn(true);
      setUserData(res.user);
    } catch (error) {
      setUserData({
        id: -1,
        email: "",
        first_name: "",
        last_name: "",
        role: "",
      });
      setisLoggedIn(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      const res = await Auth.logout();
      if (res.success) {
        setisLoggedIn(false);
        setUserData({
          id: -1,
          email: "",
          first_name: "",
          last_name: "",
          role: "",
        });
      } else {
        alert(res.message);
      }
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        currentStatus,
        userData,
        login,
        signup,
        logout,
        refreshStatus,
        verifyAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth doit être utilisé avec AuthProvider");
  }
  return context;
};
