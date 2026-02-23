import axios from "axios";
import { formatDate } from "../utils/formatting";
axios.defaults.withCredentials = true;
const base = (import.meta as any).env?.VITE_BACKEND_URL || "";

class TeamService {
  async getAllTeams() {
    try {
      const response = await axios.get(`${base}/api/teams`);
      return response.data;
    } catch (error) {
      console.error("Get all teams error:", error);
      throw error;
    }
  }

  async getTeamById(id: string) {
    try {
      const response = await axios.get(`${base}/api/teams/${id}`);
      return response.data;
    } catch (error) {
      console.error("Get team by ID error:", error);
      throw error;
    }
  }

  async getTeamNameByIdUser(id: number | null) {
    try {
      if (!id) return null;
      const response = await axios.get(`${base}/api/teams/name/${id}`);
      return response.data;
    } catch (error) {
      console.error("Get team name by ID error:", error);
      throw error;
    }
  }

  async createTeam(name: string, manager_id: number, description?: string) {
    try {
      const response = await axios.post(`${base}/api/teams`, {
        name,
        manager_id,
        description,
      });
      return response.data;
    } catch (error) {
      console.error("Create team error:", error);
      throw error;
    }
  }

  async updateTeam(
    id: string,
    name?: string,
    manager_id?: number,
    description?: string
  ) {
    try {
      const response = await axios.put(`${base}/api/teams/${id}`, {
        name,
        manager_id,
        description,
      });
      return response.data;
    } catch (error) {
      console.error("Update team error:", error);
      throw error;
    }
  }

  async getTeamKPI(id: string, startDate: Date, endDate: Date) {
    try {
      const response = await axios.get(`${base}/api/teams/${id}/kpi`, {
        params: {
          startDate: formatDate(startDate),
          endDate: formatDate(endDate),
        },
      });
      return response.data;
    } catch (error) {
      console.error("Get team KPI error:", error);
      throw error;
    }
  }

  async deleteTeam(id: string) {
    try {
      const response = await axios.delete(`${base}/api/teams/${id}`);
      return response.data;
    } catch (error) {
      console.error("Delete team error:", error);
      throw error;
    }
  }
}

const teamInstance = new TeamService();
export default teamInstance;
