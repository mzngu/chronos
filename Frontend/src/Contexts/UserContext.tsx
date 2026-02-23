import React, { createContext, useContext, useState } from "react";
import User from "../services/User";

export interface UserType {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  role: string;
  team_id: number;
  created_at: string;
  updated_at: string;
}

interface UserContextType {
  getAllUsers: () => Promise<void>;
  getUserById: (id: number) => Promise<void>;
  createUser: (data: {
    email: string;
    first_name: string;
    last_name: string;
    password: string;
    expected_clock_in?: string;
    expected_clock_out?: string;
    role?: string;
  }) => Promise<{ success: boolean; message: string }>;
  deleteUser: (id: number) => Promise<void>;
  updateUser: (
    id: number,
    email?: string,
    first_name?: string,
    last_name?: string,
    phone_number?: string,
    password?: string,
    role?: string,
    expected_clock_in?: string,
    expected_clock_out?: string,
    team_id?: number
  ) => Promise<void>;
  userList: Array<{
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    role: string;
    team_id: number;
    created_at: string;
    updated_at: string;
  }>;
  isLoading?: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [userList, setUserList] = useState<UserType[]>(() => {
    const storedUsers = localStorage.getItem("userList");
    return storedUsers ? JSON.parse(storedUsers) : [];
  });
  const [isLoading, setIsLoading] = useState(false);

  const getAllUsers = async () => {
    setIsLoading(true);
    try {
      const res = await User.getAllUsers();
      if (res.success && res.data) {
        setUserList(res.data);
        localStorage.setItem("userList", JSON.stringify(res.data));
      }
    } catch (error) {
      console.error("Erreur lors du fetch des utilisateurs :", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getUserById = async (id: number) => {
    try {
      const res = await User.getUserById(id);
      if (res.success) {
        return res.data;
      } else {
        return null;
      }
    } catch {
      return null;
    }
  };

  const createUser = async (data: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    expected_clock_in?: string;
    expected_clock_out?: string;
    role?: string;
  }) => {
    try {
      // On prépare la payload complète attendue par le backend
      const payload = {
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        password: data.password,
        expected_clock_in: data.expected_clock_in || "09:00:00",
        expected_clock_out: data.expected_clock_out || "18:00:00",
        role: data.role || "employee",
      };

      const res = await User.createUser(payload);

      if (res.success) {
        await getAllUsers(); // Rafraîchir la liste des utilisateurs
        return { success: true, message: "User created successfully" };
      } else {
        return { success: false, message: res.message || "Creation failed" };
      }
    } catch (error) {
      console.error("Erreur lors de la création de l’utilisateur :", error);
      return { success: false, message: "Erreur lors de la création" };
    }
  };

  const updateUser = async (
    id: number,
    first_name?: string,
    last_name?: string,
    email?: string,
    phone_number?: string,
    password?: string,
    role?: string,
    expected_clock_in?: string,
    expected_clock_out?: string,
    team_id?: number | undefined
  ) => {
    try {
      const res = await User.updateUser(
        id.toString(),
        first_name || "",
        last_name || "",
        email || "",
        phone_number || "",
        password || "",
        role || "",
        expected_clock_in || "",
        expected_clock_out || "",
        team_id?.toString() ?? ""
      );
      if (res.success) {
        return res.message;
      } else {
        return "update failed";
      }
    } catch {
      return "update failed";
    }
  };

  const deleteUser = async (id: number) => {
    try {
      const res = await User.deleteUser(id.toString());
      if (res.success) {
        await getAllUsers();
        return res.message;
      } else {
        return "delete failed";
      }
    } catch {
      return "delete failed";
    }
  };

  return (
    <UserContext.Provider
      value={{
        getAllUsers,
        getUserById,
        updateUser,
        createUser,
        deleteUser,
        userList,
        isLoading,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser doit être utilisé avec UserProvider");
  }
  return context;
};
