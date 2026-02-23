import React, { useState, useEffect } from 'react'
import UserInfoBar from '../Components/UserInfoBar'
import { useParams } from 'react-router-dom'
import { useUser } from '../Contexts/UserContext'
import { useAuth } from '../Contexts/AuthContext'
import { useTeam } from '../Contexts/TeamContext'
import { validateInput, validateFrenchPhone } from '../utils/validateInput'
import { useNavigate } from 'react-router-dom'

import Signup from '../Components/Signup'
import EmployeeKPI from '../Components/EmployeeKPI'
import User from "../services/User";

const ProfileEdition: React.FC = () => {
  const navigate = useNavigate();
  let params = useParams();
  const { getUserById, updateUser, deleteUser, getAllUsers } = useUser();
  const { teamList, getAllTeams } = useTeam();
  const { userData, logout } = useAuth();
  const userId = params.userId ? parseInt(params.userId) : null; // recup l'id de l'url pour les req de update et delete

  const [currPage, setCurrPage] = useState<'edition' | 'stats'>('edition');// pour switcher de page

  const date = new Date();
  const [startDate, setStartDate] = useState<Date>(new Date(date.getFullYear(), date.getMonth(), 1));// start of month
  const [endDate, setEndDate] = useState<Date>(new Date(date.getFullYear(), date.getMonth() + 1, 0)); // end of month

  // represente l'etat de l'user selectionné, contrairement à userData, qui représente l'user connécté
  const [thisUserData, setThisUserData] = useState<{ id: number, email: string; first_name: string, last_name: string, phone_number: string, role: string, expected_clock_in: string, expected_clock_out: string, team_id: number | undefined } | null>(null);

  const [updateData, setUpdateData] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    password: string;
    confirmPassword: string;
    role: string;
    expectedClockIn: string;
    expectedClockOut: string;
    teamId: number | undefined;
  }>({
    firstName: thisUserData ? thisUserData.first_name : "",
    lastName: thisUserData ? thisUserData.last_name : "",
    email: thisUserData ? thisUserData.email : "",
    phoneNumber: thisUserData ? thisUserData.phone_number : "",
    password: "",
    confirmPassword: "",
    role: "",
    expectedClockIn: "",
    expectedClockOut: "",
    teamId: undefined
  });

  // KPI
  const [userDataKPI, setUserDataKPI] = useState(null);

  useEffect(() => {
    const fetchKPI = async () => {
      if (thisUserData?.id) {
        const res = await User.getUserKPI(
          thisUserData.id,
          startDate,
          endDate
        );

        if (res?.data?.length > 0) {
          setUserDataKPI({
            ...res.data[0],
            start_date: startDate,
            end_date: endDate
          });
        }
      }
    };
    fetchKPI();
  }, [thisUserData, startDate, endDate]);

  // changer la date pour les kpis
  const handleChangeDate = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>, type: string) => {
    if (type === "start") setStartDate(new Date(e.target.value));

    if (type === "end") setEndDate(new Date(e.target.value));
  }

  // charger les infos de l'utilisateur via son id
  useEffect(() => {
    const getUserByIdHandler = async () => {
      if (userId) {
        const data = await getUserById(userId);
        if (data !== undefined && data !== null) {
          setThisUserData(data);
        }
      }
    }
    getUserByIdHandler();
  }, [userId])

  useEffect(() => {
    setUpdateData({
      firstName: thisUserData?.first_name ?? "",
      lastName: thisUserData?.last_name ?? "",
      email: thisUserData?.email ?? "",
      phoneNumber: thisUserData?.phone_number ?? "",
      password: "",
      confirmPassword: "",
      role: thisUserData?.role ?? "",
      expectedClockIn: thisUserData?.expected_clock_in ?? "",
      expectedClockOut: thisUserData?.expected_clock_out ?? "",
      teamId: thisUserData?.team_id ?? undefined
    })
  }, [thisUserData])

  // charger les equipes
  useEffect(() => {
    const fetchTeams = async () => {
      if (!teamList || (Array.isArray(teamList) && !teamList.length)) {
        await getAllTeams();
      }
    }
    fetchTeams();
  }, []);

  // update
  const handleUpdateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setUpdateData({ ...updateData, [e.target.name]: e.target.value });

  const handleUpdateSubmit = async () => {
    //check if passwords match
    if (updateData.password !== updateData.confirmPassword) {
      alert("passwords do not match");
      return;
    }

    if (userId) {
      //control inputs :
      const first_name_error = validateInput("first name", updateData.firstName, false, false, 2);
      const last_name_error = validateInput("last name", updateData.lastName, false, false, 2);
      const email_error = validateInput("email", updateData.email, false, true, 2);
      const password_error = validateInput("password", updateData.password, false, false, 2);
      let phone_error = null;
      if (updateData.phoneNumber) {
        phone_error = validateFrenchPhone("phone number", updateData.phoneNumber, false);
      }

      if (first_name_error) return alert(first_name_error)
      if (last_name_error) return alert(last_name_error)
      if (email_error) return alert(email_error)
      if (password_error) return alert(password_error)
      if (phone_error) return alert(phone_error)

      const message = await updateUser(
        userId,
        updateData.firstName,
        updateData.lastName,
        updateData.email,
        updateData.phoneNumber,
        updateData.password,
        updateData.role,
        updateData.expectedClockIn,
        updateData.expectedClockOut,
        updateData.teamId
      );

      if (message !== undefined && message !== null) {
        alert(message);
        await getAllUsers();
        window.location.reload();
      }
    }
  }

  //delete
  const handleDelete = async () => {
    if (["admin", "manager"].includes(userData?.role ?? "")) {
      if (confirm('confirm deletion of user ?')) {
        if (userId) {
          const message = await deleteUser(userId);
          if (message !== undefined && message !== null) {
            alert(message);

            // deconnecter l'utilisateur si il supprime son propre compte
            if (userData.id === userId) {
              await logout();
            }
            await getAllUsers();
            navigate('/'); //retour
          }
        } else alert('nothing to delete')
      }
    }
  }

  return (
    <div className='w-full flex flex-col flex-grow gap-6'>

      <UserInfoBar thisUserData={thisUserData} currentStatus="todo" onDelete={handleDelete} />

      <div className='bg-white rounded-xl flex-grow'>
        {/* header */}
        <div className='border-b border-neutral-300'>

          <button className={`cursor-pointer p-3 ${currPage === 'edition' ? 'font-bold text-blue-950 border-b-4 border-orange-400' : 'font-bold text-neutral-300'}`}
            onClick={() => setCurrPage('edition')}
          >
            Edition
          </button>
          <button className={`cursor-pointer p-3 ${currPage === 'stats' ? 'font-bold text-blue-950 border-b-4 border-orange-400' : 'font-bold text-neutral-300'}`}
            onClick={() => setCurrPage('stats')}
          >
            Stats
          </button>
        </div>

        <div className='flex flex-grow p-6 '>
          {currPage === 'edition' ?
            <Signup
              data={updateData}
              onChange={handleUpdateChange}
              onSubmit={handleUpdateSubmit}
              label={"Save Changes"}
              fullEdit={["manager", "admin"].includes(userData?.role ?? null)}
              teamList={teamList}
            />
            :
            <div className="w-full">
              {userDataKPI ? (
                <EmployeeKPI data={userDataKPI} onDateChange={handleChangeDate} />
              ) : (
                <p>Chargement des statistiques...</p>
              )}
            </div>
          }

        </div>
      </div>
    </div>
  )
}

export default ProfileEdition