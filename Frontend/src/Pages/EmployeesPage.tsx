import React, { useEffect, useState } from 'react';
import { Edit, Plus, RefreshCcw, Clock } from 'lucide-react';
import { useUser } from '../Contexts/UserContext';
import { useNavigate } from 'react-router-dom';
import CreateUserPopup from '../Components/PopUp/CreateUserPopup';
import ClockEdit from '../Components/PopUp/ClockEdit';
import type { UserType } from '../Contexts/UserContext';

const EmployeesPage: React.FC = () => {
  const navigate = useNavigate();
  const { userList, getAllUsers, isLoading } = useUser();
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [isAddPopupActive, setIsAddPopupActive] = useState(false);
  const [isClockEditPopupActive, setIsClockEditPopupActive] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Charger la liste des utilisateurs au premier rendu
  useEffect(() => {
    if (!userList || userList.length === 0) {
      getAllUsers();
    }
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await getAllUsers();
    setRefreshing(false);
  };

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500">loading...</div>;
  }

  if (userList.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        No employee found.
        <button
          onClick={handleRefresh}
          className="ml-3 px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors"
        >
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="flex-grow">
      <CreateUserPopup
        isOpen={isAddPopupActive}
        onClose={() => setIsAddPopupActive(false)}
      />

      <ClockEdit 
        isOpen={isClockEditPopupActive}
        onClose={() => {setSelectedUser(null); setIsClockEditPopupActive(false)}}
        selectedUser={selectedUser}
      />

      <main className="">
        <div className="max-w-7xl mx-auto">
          {/* En-tête avec bouton refresh */}
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-semibold text-gray-800">Employees</h1>
            <button
              onClick={handleRefresh}
              disabled={isLoading || refreshing}
              className={`cursor-pointer flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors ${
                isLoading || refreshing ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <RefreshCcw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-sm max-h-[calc(100vh-220px)] flex flex-col">
            <div className="flex-grow overflow-auto rounded-lg">
              <table className="w-full min-w-max border-separate border-spacing-0">
                <thead className='sticky top-0 bg-white'>
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium border-b border-gray-200 text-gray-500">Employee</th>
                    <th className="px-6 py-4 text-left text-sm font-medium border-b border-gray-200 text-gray-500">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-medium border-b border-gray-200 text-gray-500">Team</th>
                    <th className="px-6 py-4 text-left text-sm font-medium border-b border-gray-200 text-gray-500">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-medium border-b border-l border-gray-200 text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {userList.map((user) => (
                    <tr
                      key={user.id}
                      className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                        selectedRow === user.id ? 'ring-2 ring-purple-500 bg-purple-50' : ''
                      }`}
                      onClick={() => setSelectedRow(user.id)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-700 font-semibold text-sm">
                            {user.first_name?.[0] ?? '?'}
                            {user.last_name?.[0] ?? ''}
                          </div>
                          <span className="font-medium text-gray-900">
                            {user.first_name} {user.last_name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{user.email}</td>
                      <td className="px-6 py-4 text-gray-600">{user.team_id || '—'}</td>
                      <td className="px-6 py-4 text-gray-600">{user.role || '—'}</td>
                      <td className="px-6 py-5 text-center flex justify-around border-l border-gray-200">
                        <button
                          className="cursor-pointer p-2 hover:bg-gray-200 rounded transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/profile-edit/${user.id}`);
                          }}
                          title='clock in & out edition'
                        >
                          <Edit className="w-5 h-5 text-gray-600" />
                        </button>
                        <button
                          className="cursor-pointer p-2 hover:bg-gray-200 rounded transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedUser(user);
                            setIsClockEditPopupActive(true);
                          }}
                        >
                          <Clock className="w-5 h-5 text-gray-600" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bouton flottant pour ajouter un utilisateur */}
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

export default EmployeesPage;
