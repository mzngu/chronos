import axios from "axios";
import { formatDate } from "../utils/formatting";
axios.defaults.withCredentials = true;
const base = (import.meta as any).env?.VITE_BACKEND_URL || "";

class User {
  async getAllUsers() {
    try {
      const response = await axios.get(`${base}/api/users`);

      return response.data;
    } catch (error) {
      console.error("Get all users error:", error);
      throw error;
    }
  }

  async getUserById(id: number) {
    try {
      const response = await axios.get(`${base}/api/users/${id}`);
      return response.data;
    } catch (error) {
      console.error("Get user by ID error:", error);
      throw error;
    }
  }

  async createUser(data: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    expected_clock_in: string;
    expected_clock_out: string;
    role?: string;
  }) {
    try {
      const response = await axios.post(`${base}/api/users`, {
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        password: data.password,
        expected_clock_in: data.expected_clock_in,
        expected_clock_out: data.expected_clock_out,
        role: data.role,
      });
      return response.data;
    } catch (error) {
      console.error("Create user error:", error);
      throw error;
    }
  }

  async updateUser(
    id: string,
    first_name: string,
    last_name: string,
    email: string,
    phone_number: string,
    password: string,
    role: string,
    expected_clock_in: string,
    expected_clock_out: string,
    team_id: string
  ) {
    try {
      const response = await axios.put(`${base}/api/users/${id}`, {
        first_name,
        last_name,
        email,
        phone_number,
        password,
        role,
        expected_clock_in,
        expected_clock_out,
        team_id,
      });
      return response.data;
    } catch (error) {
      console.error("Update user error:", error);
      throw error;
    }
  }

  async deleteUser(id: string) {
    try {
      const response = await axios.delete(`${base}/api/users/${id}`);
      return response.data;
    } catch (error) {
      console.error("Delete user error:", error);
      throw error;
    }
  }

  async getUserKPI(id: number | undefined, startDate: Date, endDate: Date) {
    try {
      const response = await axios.get(`${base}/api/users/${id}/kpi`, {
        params: {
          startDate: formatDate(startDate),
          endDate: formatDate(endDate),
        },
      });

      return response.data;
    } catch (error) {
      console.error("Get user KPI error:", error);
      throw error;
    }
  }
}

const userInstance = new User();
export default userInstance;
