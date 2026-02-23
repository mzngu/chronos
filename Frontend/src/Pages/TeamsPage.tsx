import React, { useEffect, useState } from "react";
import { Edit, Plus, RefreshCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTeam } from "../Contexts/TeamContext";
import CreateTeamPopup from "../Components/PopUp/CreateTeamPopup";

const TeamsPage: React.FC = () => {
  const { teamList, getAllTeams, isLoading } = useTeam();
  const [refreshing, setRefreshing] = useState(false);
  const [isAddPopupActive, setIsAddPopupActive] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Toujours rafraîchir pour récupérer manager_name / manager_email
    getAllTeams();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await getAllTeams();
    setRefreshing(false);
  };

  const handleEdit = (teamId: number) => {
    navigate(`/team-edit/${teamId}`);
  };

  return (
    <div className="flex-grow">
      <CreateTeamPopup
        isOpen={isAddPopupActive}
        onClose={() => setIsAddPopupActive(false)}
      />
      <main className="">
        <div className="max-w-7xl mx-auto">
          {/* Header avec bouton Refresh */}
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-semibold text-gray-800">Teams</h1>
            <button
              onClick={handleRefresh}
              disabled={isLoading || refreshing}
              className={`cursor-pointer flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors ${
                isLoading || refreshing ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              <RefreshCcw
                className={`w-5 h-5 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-sm max-h-[calc(100vh-220px)] flex flex-col">
            <div className="flex-grow overflow-auto rounded-lg">
              <table className="w-full min-w-max border-separate border-spacing-0">
                <thead className="sticky top-0 bg-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium border-b border-gray-200 text-gray-500">
                      Team
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium border-b border-gray-200 text-gray-500">
                      Current status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium border-b border-gray-200 text-gray-500">
                      Manager
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium border-b border-gray-200 text-gray-500">
                      Edit
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-8 text-center text-gray-500"
                      >
                        Chargement des équipes...
                      </td>
                    </tr>
                  ) : teamList.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-8 text-center text-gray-500"
                      >
                        Aucune équipe trouvée.
                      </td>
                    </tr>
                  ) : (
                    teamList.map((team) => (
                      <tr
                        key={team.id}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                      >
                        {/* name */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-700 font-semibold text-sm">
                              {team.name[0]?.toUpperCase() || "?"}
                            </div>
                            <span className="font-medium text-gray-900">
                              {team.name}
                            </span>
                          </div>
                        </td>

                        {/* status */}
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
                            {team.clocked_in_count || 0}/
                            {team.total_users_count || 0} working
                          </span>
                        </td>

                        <td className="px-6 py-4 text-gray-600">
                          {team.manager_name || "—"}
                        </td>

                        {/* edition */}
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleEdit(team.id)}
                            className="cursor-pointer p-2 hover:bg-gray-100 rounded transition-colors"
                          >
                            <Edit className="w-5 h-5 text-gray-600" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bouton + flottant */}
          <button
            className="fixed bottom-8 right-8 w-14 h-14 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center transition-colors"
            onClick={() => setIsAddPopupActive(true)}
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </main>
    </div>
  );
};

export default TeamsPage;
