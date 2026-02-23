import axios from "axios";
axios.defaults.withCredentials = true;
const base = (import.meta as any).env?.VITE_BACKEND_URL || "";

class Clocks {

  async getAll() {
    try {
      const response = await axios.get(`${base}/api/clocks`);
      return response.data
    } catch (error) {
      console.error("getall clocks error:", error);
      throw error;
    }
  }

  async getByUserByDate(userId: number, date: string) {
    try {
      const response = await axios.get(
        `${base}/api/clocks/get/byuserbydate/${userId}`,
        {
          params: { date },
          validateStatus: (status) => status < 500
        }
      );

      return response?.data ?? null;
    } catch (error) {
      console.error("get clock ByUserByDate error:", error);
      return null;
    }
  }

  async clock_in(userId: number) {
    try {
      const response = await axios.post(
        `${base}/api/clocks/in/${userId}`,
        {},
        {
          withCredentials: true,
          validateStatus: (status) => status < 500,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Clock in error:", error);
      throw error;
    }
  }

  async clock_out(userId: number) {
    try {
      const response = await axios.post(
        `${base}/api/clocks/out/${userId}`,
        {},
        {
          withCredentials: true,
          validateStatus: (status) => status < 500,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Clock out error:", error);
      throw error;
    }
  }

  async get_clock_in(userId: number) {
    try {
      const response = await axios.get(`${base}/api/clocks/get/in/${userId}`);
      const clock = response.data?.data;
      if (clock && clock.clock_in) return true;
      else return false;
    } catch (error) {
      console.error("Clock in error:", error);
      throw error;
    }
  }

  async get_clock_out(userId: number) {
    try {
      const response = await axios.get(`${base}/api/clocks/get/out/${userId}`);
      const clock = response.data?.data;
      if (clock && clock.clock_out) return true;
      else return false;
    } catch (error) {
      console.error("Clock out error:", error);
      throw error;
    }
  }

  async updateClock(id: number, date: string, clock_in: string, clock_out: string, worked_hours: number) {
    try {
      const response = await axios.put(`${base}/api/clocks/${id}`, {
        date,
        clock_in,
        clock_out,
        worked_hours
      });
      const data = response.data;
      return data;
    } catch (error) {
      console.error('update clock error');
      throw error;
    }
  }

  async createClock(user_id: number, date: string, clock_in: string, clock_out: string, worked_hours: number) {
    try {
      const response = await axios.post(`${base}/api/clocks`, {
          user_id,
          date,
          clock_in,
          clock_out,
          worked_hours
      });
      const data = response.data;
      return data;
    } catch (error) {
      console.error('update clock error', error);
      throw error;
    }
  }
}

const userInstance = new Clocks();
export default userInstance;
