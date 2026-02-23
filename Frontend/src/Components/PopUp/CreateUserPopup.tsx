import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import PopupWrapper from "./PopupWrapper";
import { useUser } from "../../Contexts/UserContext";

interface CreateUserPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateUserPopup: React.FC<CreateUserPopupProps> = ({
  isOpen,
  onClose,
}) => {
  const { createUser } = useUser();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    expectedClockIn: "",
    expectedClockOut: "",
    role: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (formData.password !== formData.confirmPassword) {
      alert("Les mots de passe ne correspondent pas");
      return;
    }

    if (!formData.expectedClockIn || !formData.expectedClockOut) {
      alert("Veuillez renseigner les horaires d'arrivée et de départ");
      return;
    }

    if (!formData.role) {
      alert("Veuillez sélectionner un rôle");
      return;
    }

    setLoading(true);
    const res = await createUser({
      first_name: formData.firstName,
      last_name: formData.lastName,
      email: formData.email,
      password: formData.password,
      expected_clock_in: formData.expectedClockIn,
      expected_clock_out: formData.expectedClockOut,
      role: formData.role,
    });
    setLoading(false);

    if (res?.success) {
      alert("User added successfully!");
      onClose();
    } else {
      alert(res?.message || "Error creating user");
    }
  };

  return (
    <PopupWrapper isOpen={isOpen} onClose={onClose} title="Create a new user">
      <div className="space-y-4">
        <input
          name="firstName"
          placeholder="First Name"
          value={formData.firstName}
          className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg 
                     text-blue-900 placeholder-blue-700 focus:outline-none focus:border-blue-400"
          onChange={handleChange}
        />

        <input
          name="lastName"
          placeholder="Last Name"
          value={formData.lastName}
          className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg 
                     text-blue-900 placeholder-blue-700 focus:outline-none focus:border-blue-400"
          onChange={handleChange}
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={formData.email}
          className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg 
                     text-blue-900 placeholder-blue-700 focus:outline-none focus:border-blue-400"
          onChange={handleChange}
        />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-blue-800 mb-1">
              Expected Clock In
            </label>
            <input
              type="time"
              name="expectedClockIn"
              value={formData.expectedClockIn}
              className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg 
                         text-blue-900 focus:outline-none focus:border-blue-400"
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-800 mb-1">
              Expected Clock Out
            </label>
            <input
              type="time"
              name="expectedClockOut"
              value={formData.expectedClockOut}
              className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg 
                         text-blue-900 focus:outline-none focus:border-blue-400"
              onChange={handleChange}
            />
          </div>
        </div>

        <select
          className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg 
                     text-blue-900 focus:outline-none focus:border-blue-400"
          name="role"
          value={formData.role}
          onChange={handleChange}
        >
          <option value="" disabled>
            role
          </option>
          <option value="manager">manager</option>
          <option value="employee">employee</option>
        </select>

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={formData.password}
            className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg 
                       text-blue-900 placeholder-blue-700 focus:outline-none focus:border-blue-400"
            onChange={handleChange}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-400 hover:text-blue-500"
          >
            {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>
        </div>

        <div className="relative">
          <input
            type={showConfirm ? "text" : "password"}
            name="confirmPassword"
            placeholder="Re-enter Password"
            value={formData.confirmPassword}
            className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg 
                       text-blue-900 placeholder-blue-700 focus:outline-none focus:border-blue-400"
            onChange={handleChange}
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-400 hover:text-blue-500"
          >
            {showConfirm ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>
        </div>

        <button
          disabled={loading}
          onClick={handleSubmit}
          className={`w-full mt-4 py-3 rounded-lg font-medium transition-colors ${
            loading
              ? "bg-gray-400 cursor-not-allowed text-white"
              : "bg-blue-500 hover:bg-blue-600 text-white"
          }`}
        >
          {loading ? "Adding..." : "Add user"}
        </button>
      </div>
    </PopupWrapper>
  );
};

export default CreateUserPopup;
