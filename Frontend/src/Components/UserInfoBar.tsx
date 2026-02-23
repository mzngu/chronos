import React, {useState} from 'react'
import Team from "../services/Team";
import { useParams } from 'react-router-dom'
import { useAuth } from '../Contexts/AuthContext';
import { getColorByLastName } from "../utils/ui";

interface UserInfoBarProps {
  thisUserData: { id: number, email?: string; first_name: string, last_name: string, phone_number?: string, role?: string, team_name?: string } | null;
  currentStatus: string;
  onDelete: () => Promise<void>;
}

const UserInfoBar: React.FC<UserInfoBarProps> = ({thisUserData, onDelete}) => {
  const { currentStatus, userData } = useAuth();
  let params = useParams();
  const userId = params.userId ? parseInt(params.userId) : null;
  const [teamName, setTeamName] = useState('');
  Team.getTeamNameByIdUser(userId)
        .then(team => {
          setTeamName(team?.data ?? "");
        })
        .catch(_ => {
          setTeamName("");
        });

  return (
    <div className='flex items-center justify-between bg-white rounded-xl h-28 p-4 text-blue-950'>
      <div className='flex items-center'>
        {/* profile picture */}
        <div className={` flex justify-center items-center h-16 w-16 ${getColorByLastName(userData?.last_name)} rounded-full`}>
            <p className='font-extrabold text-2xl text-neutral-950/55'>
              {thisUserData?.last_name?.slice(0,1).toUpperCase()}{thisUserData?.first_name?.slice(0,1).toUpperCase()}
            </p>
          </div>

        {/* user info */}
        <div className='ml-4 flex flex-col justify-center pr-4 border-r border-neutral-300'>
          <h1 className='font-bold text-2xl truncate'>{thisUserData?.first_name} {thisUserData?.last_name}</h1>
          <p className='text-neutral-400/70 truncate'>{thisUserData?.email}</p>
          <p className='text-neutral-400/70 truncate'>{thisUserData?.phone_number}</p>
        </div>

        {/* more info */}
        <div className='ml-4 grid grid-cols-2 gap-2 justify-center pr-4'>
          <p className='text-neutral-400/70'>curr. status</p>
          <div className={`px-2 ${currentStatus === "not working" ? "bg-amber-200" : "bg-green-200"}  rounded-lg flex justify-center text-neutral-950/55 font-bold`}>{currentStatus}</div>
          <p className='text-neutral-400/70'>role</p>
          <div className='px-2 bg-neutral-100 rounded-lg flex justify-center text-neutral-950/40 font-bold'>{thisUserData?.role}</div>
          <p className='text-neutral-400/70'>team</p>
          <div className='px-2 bg-neutral-100 rounded-lg flex justify-center text-neutral-950/40 font-bold'>{teamName || 'no team'}</div>
        </div>
      </div>

      {/* delete user btn */}
      {["admin","manager"].includes(userData?.role ?? "") &&
      <div>
        <button className='cursor-pointer bg-red-300 hover:bg-red-700 text-neutral-950/55 hover:text-white hover:scale-105 transition font-bold py-2 px-4 rounded-lg'
          onClick={onDelete}
        >
          Delete User
        </button>
      </div>
      }

    </div>
  )
}

export default UserInfoBar