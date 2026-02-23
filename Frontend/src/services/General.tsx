import axios from "axios";
import { formatDate } from "../utils/formatting";
axios.defaults.withCredentials = true;
const base = (import.meta as any).env?.VITE_BACKEND_URL || "";

class General {
  async getGeneralKPI(startDate: Date, endDate: Date) {
    try {
      const response = await axios.get(`${base}/api/global/kpi`, {
        params: {
          startDate: formatDate(startDate),
          endDate: formatDate(endDate),
        },
      });

      return response.data;
    } catch (error) {
      console.error("Get general KPI error:", error);
      throw error;
    }
  }
}

const generalInstance = new General();
export default generalInstance;
