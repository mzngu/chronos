import axios from "axios";
axios.defaults.withCredentials = true;
const base = (import.meta as any).env?.VITE_BACKEND_URL || "";

class Auth {
  async login(email: string, password: string) {
    try {
      const response = await axios.post(
        `${base}/api/login`,
        { email, password },
        {
          withCredentials: true,
          validateStatus: (status) => status < 500,
        }
      );

      return response.data;
    } catch (error: any) {
      console.error("Erreur de connexion :", error);
      throw error;
    }
  }

  async signup(
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ) {
    try {
      const expected_clock_in = "09:00:00";
      const expected_clock_out = "18:00:00";
      const role = "employee";
      const response = await axios.post(
        `${base}/api/users`,
        {
          first_name: firstName,
          last_name: lastName,
          email,
          password,
          role,
          expected_clock_in,
          expected_clock_out,
        },
        {
          withCredentials: true,
          validateStatus: (status) => status < 500,
        }
      );

      console.log(response);

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        console.log("Token reçu :", response.data.token);
      } else {
        console.warn(
          "Aucun token reçu dans la réponse (auth via cookie probable)"
        );
      }

      return response.data;
    } catch (error: any) {
      console.error("Erreur de connexion :", error);
      throw error;
    }
  }

  async logout() {
    try {
      const response = await axios.post(`${base}/api/logout`);
      return response.data;
    } catch (error: any) {
      console.error("Logout error:", error);
      throw error;
    }
  }

  async checkAuth() {
    try {
      const response = await axios.get(`${base}/api/checkauth`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status >= 500) {
        console.error("check auth error:", error);
      }
      return null;
    }
  }
}

const authInstance = new Auth();
export default authInstance;
