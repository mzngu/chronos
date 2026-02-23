import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import PopupWrapper from "./PopupWrapper";
import { useTeam } from "../../Contexts/TeamContext";
import { useUser } from "../../Contexts/UserContext";

interface CreateTeamPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateTeamPopup = ({ isOpen, onClose }: CreateTeamPopupProps) => {
  const { createTeam } = useTeam();
  const { userList, getAllUsers } = useUser();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    teamName: "",
    managerId: "",
    description: "",
  });

  // Get managers from user list
  const managers = userList.filter((user) => ["manager"].includes(user.role));

  useEffect(() => {
    if (isOpen && (!userList || userList.length === 0)) {
      getAllUsers();
    }
  }, [isOpen]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!formData.teamName || !formData.managerId || !formData.description) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    const res = await createTeam({
      name: formData.teamName,
      manager_id: parseInt(formData.managerId, 10),
      description: formData.description,
    });
    setLoading(false);

    if (res?.success) {
      alert("Team created successfully");
      setFormData({ teamName: "", managerId: "", description: "" });
      onClose();
    } else {
      alert(res?.message || "Error creating team");
    }
  };

  return (
    <PopupWrapper isOpen={isOpen} onClose={onClose} title="Add a new team">
      <div className="space-y-4">
        <input
          name="teamName"
          placeholder="Team name"
          value={formData.teamName}
          className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg text-blue-900 placeholder-blue-700 focus:outline-none focus:border-blue-400"
          onChange={handleChange}
        />

        <div className="relative">
          <select
            name="managerId"
            value={formData.managerId}
            className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg text-blue-900 focus:outline-none focus:border-blue-400 appearance-none"
            onChange={handleChange}
          >
            <option value="">Choose a manager</option>
            {managers.map((manager) => (
              <option key={manager.id} value={manager.id}>
                {manager.first_name} {manager.last_name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-400 pointer-events-none"
            size={24}
          />
        </div>

        <textarea
          name="description"
          placeholder="Description"
          value={formData.description}
          className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-300 rounded-lg text-blue-900 placeholder-blue-700 focus:outline-none focus:border-blue-400 resize-none"
          rows={8}
          onChange={handleChange}
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-4 py-3 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create team"}
        </button>
      </div>
    </PopupWrapper>
  );
};

export default CreateTeamPopup;
