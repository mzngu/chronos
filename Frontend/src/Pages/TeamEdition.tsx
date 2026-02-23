import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TeamKPI from "../Components/TeamKPI";
import Input from "../Components/ui/Input";
import { useTeam } from "../Contexts/TeamContext";
import { useUser } from "../Contexts/UserContext";
import Team from "../services/Team";

type TabKey = "edition" | "stats";

interface TeamData {
  id: number;
  name: string;
  description?: string | null;
  manager_id: number | null;
  manager_name?: string | null;
  manager_email?: string | null;
  clocked_in_count?: number;
  total_users_count?: number;
}

const TeamEdition: React.FC = () => {
  const navigate = useNavigate();
  const { teamId } = useParams();
  const { teamList, getAllTeams } = useTeam();
  const { userList, getAllUsers } = useUser();

  const [tab, setTab] = useState<TabKey>("edition");
  const [teamData, setTeamData] = useState<TeamData | null>(null);
  const [isLoadingTeam, setIsLoadingTeam] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    managerId: "",
  });

  const today = new Date();
  const [startDate, setStartDate] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [endDate, setEndDate] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth() + 1, 0)
  );
  const [teamKPI, setTeamKPI] = useState<any>(null);

  const managers = useMemo(
    () => userList.filter((user) => ["manager", "admin"].includes(user.role)),
    [userList]
  );

  const loadTeam = async () => {
    if (!teamId) return;
    setIsLoadingTeam(true);
    try {
      const idNum = parseInt(teamId, 10);
      let team = teamList.find((t) => t.id === idNum);

      if (!team) {
        const res = await Team.getTeamById(teamId);
        if (res?.data) {
          team = res.data;
        }
      }

      if (team) {
        setTeamData({
          id: team.id,
          name: team.name,
          description: team.description,
          manager_id: team.manager_id,
          manager_name: team.manager_name,
          manager_email: team.manager_email,
          clocked_in_count: team.clocked_in_count,
          total_users_count: team.total_users_count,
        });
        setFormData({
          name: team.name || "",
          description: team.description || "",
          managerId: team.manager_id ? team.manager_id.toString() : "",
        });
      }
    } finally {
      setIsLoadingTeam(false);
    }
  };

  useEffect(() => {
    if (!userList || userList.length === 0) {
      getAllUsers();
    }
  }, []);

  useEffect(() => {
    loadTeam();
    if (!teamList || teamList.length === 0) {
      getAllTeams();
    }
  }, [teamId]);

  useEffect(() => {
    const fetchKPI = async () => {
      if (!teamId) return;
      try {
        const res = await Team.getTeamKPI(teamId, startDate, endDate);
        if (res?.data?.length > 0) {
          setTeamKPI({
            ...res.data[0],
            start_date: startDate,
            end_date: endDate,
          });
        } else {
          setTeamKPI(null);
        }
      } catch (error) {
        console.error("Team KPI load error", error);
        setTeamKPI(null);
      }
    };
    fetchKPI();
  }, [teamId, startDate, endDate]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!teamId || !teamData) return;
    setIsSaving(true);
    try {
      const res = await Team.updateTeam(
        teamId,
        formData.name || teamData.name,
        formData.managerId
          ? parseInt(formData.managerId, 10)
          : teamData.manager_id || undefined,
        formData.description || teamData.description || ""
      );
      if (res?.success) {
        alert(res.message || "Team updated");
        await getAllTeams();
        await loadTeam();
      } else {
        alert(res?.message || "Update failed");
      }
    } catch (error) {
      alert("Error updating team");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangeDate = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    type: string
  ) => {
    const value = new Date(e.target.value);
    if (type === "start") setStartDate(value);
    if (type === "end") setEndDate(value);
  };

  if (!teamId) {
    return <div className="w-full">No team selected.</div>;
  }

  if (isLoadingTeam || !teamData) {
    return <div className="w-full">Loading team...</div>;
  }

  const managerDisplay = teamData.manager_name || "Not defined";

  return (
    <div className="w-full flex flex-col flex-grow gap-4">
      <div className="bg-white rounded-xl p-4 shadow-sm flex flex-col gap-2">
        <div className="flex items-center gap-4">
          <div className='border-r border-neutral-300 pr-4'>
            <h1 className="text-2xl font-semibold text-gray-800">
              {teamData.name}
            </h1>
            <p className="text-gray-500 text-sm">Manager : {managerDisplay}</p>
          </div>
          <div className="text-sm text-gray-500">
            <p>• Members : <span className='font-bold'>{teamData.total_users_count ?? 0}</span></p>

            <p>• Currently working : <span className='font-bold'>{teamData.clocked_in_count ?? 0}</span></p>
            
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl flex-grow shadow-sm">
        <div className="border-b border-neutral-200 flex">
          <button
            className={`cursor-pointer p-3 ${tab === "edition"
                ? "font-bold text-blue-950 border-b-4 border-orange-400"
                : "font-bold text-neutral-300"
              }`}
            onClick={() => setTab("edition")}
          >
            Edition
          </button>
          <button
            className={`cursor-pointer p-3 ${tab === "stats"
                ? "font-bold text-blue-950 border-b-4 border-orange-400"
                : "font-bold text-neutral-300"
              }`}
            onClick={() => setTab("stats")}
          >
            Stats
          </button>
        </div>

        <div className="p-6">
          {tab === "edition" ? (
            <div className="max-w-xl space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Team name
                </label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nom de l'équipe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Description de l'équipe"
                  className="w-full px-4 py-2 bg-blue-50 border-2 border-blue-400 rounded-xl text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Manager
                </label>
                <select
                  name="managerId"
                  value={formData.managerId}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-blue-50 border-2 border-blue-400 rounded-xl text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Non défini</option>
                  {managers.map((manager) => (
                    <option key={manager.id} value={manager.id}>
                      {manager.first_name} {manager.last_name} ({manager.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  className="cursor-pointer px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  onClick={handleSave}
                  disabled={isSaving}
                  type="button"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  className="cursor-pointer px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
                  onClick={() => navigate(-1)}
                  type="button"
                >
                  Back
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-8 w-full">
              {teamKPI ? (
                <TeamKPI data={teamKPI} onDateChange={handleChangeDate} />
              ) : (
                <div className="flex items-center justify-center h-64 text-gray-400 animate-pulse text-xl font-bold">
                  Gathering team statistics...
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeamEdition;
