import React, { createContext, useContext, useState } from "react";
import Team from "../services/Team";

interface TeamType {
  id: number;
  name: string;
  description?: string | null;
  manager_id: number;
  manager_name?: string;
  manager_email?: string;
  clocked_in_count?: number;
  total_users_count?: number;
  created_at: string;
  updated_at: string;
}

interface TeamContextType {
  getAllTeams: () => Promise<void>;
  createTeam: (data: {
    name: string;
    manager_id: number;
    description: string;
  }) => Promise<{ success: boolean; message: string }>;
  teamList: TeamType[];
  isLoading: boolean;
}

const TeamContext = createContext<TeamContextType | undefined>(undefined);

export const TeamProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [teamList, setTeamList] = useState<TeamType[]>(() => {
    const stored = localStorage.getItem("teamList");
    return stored ? JSON.parse(stored) : [];
  });

  const [isLoading, setIsLoading] = useState(false);

  const createTeam = async (data: {
    name: string;
    manager_id: number;
    description: string;
  }) => {
    try {
      const res = await Team.createTeam(
        data.name,
        data.manager_id,
        data.description
      );

      if (res.success) {
        await getAllTeams();
        return { success: true, message: "Team created successfully" };
      } else {
        return { success: false, message: res.message || "Creation failed" };
      }
    } catch (error) {
      console.error("Erreur lors de la création de l’équipe :", error);
      return { success: false, message: "Erreur lors de la création" };
    }
  };

  const getAllTeams = async () => {
    setIsLoading(true);
    try {
      const res = await Team.getAllTeams();
      if (res.success && res.data) {
        setTeamList(res.data);
        localStorage.setItem("teamList", JSON.stringify(res.data));
      }
    } catch (error) {
      console.error("Erreur lors du fetch des teams :", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TeamContext.Provider
      value={{ getAllTeams, teamList, createTeam, isLoading }}
    >
      {children}
    </TeamContext.Provider>
  );
};

export const useTeam = (): TeamContextType => {
  const context = useContext(TeamContext);
  if (!context)
    throw new Error("useTeam doit être utilisé dans un TeamProvider");
  return context;
};
