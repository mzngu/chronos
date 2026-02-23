import { useEffect, useState } from "react";
import PopupWrapper from "./PopupWrapper";
import type { UserType } from "../../Contexts/UserContext";
import { formatDate } from "../../utils/formatting";
import Clocks from "../../services/Clock"

interface ClockEditInterface {
  isOpen: boolean;
  onClose: () => void | undefined;
  selectedUser: UserType | null;
}

const ClockEdit = ({ isOpen, onClose, selectedUser }: ClockEditInterface) => {
  const [date, setDate] = useState<string>(formatDate(new Date()));
  const [clock_in, setClock_in] = useState<string | undefined>(undefined);
  const [clock_out, setClock_out] = useState<string | undefined>(undefined);
  const [clockId, setClockId] = useState<number | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState<boolean>(false);

  useEffect(() => {
    const getClock = async () => {
      if(!selectedUser?.id || !date) return;
      const res = await Clocks.getByUserByDate(selectedUser.id, date);
      const clock = res?.data;

      if (clock) {
        clock.clock_in && setClock_in(clock.clock_in.slice(0, 5));
        clock.clock_out && setClock_out(clock.clock_out.slice(0, 5));
        setClockId(clock.id)
      } else {
        setClock_in(undefined);
        setClock_out(undefined);
      }
    }
    getClock();

  }, [selectedUser, date]);

  const clearData = () => {
    setClock_in(undefined);
    setClock_out(undefined);
    setDate(formatDate(new Date()));
  }

  const updateWrapper = async () => {
    if (!selectedUser?.id) return alert('no employee selected');
    if(!clock_out && !clock_in) return alert('clock in and clock out are needed to complete form');
    const clockInHour = parseInt((clock_in ?? "0").split(':')[0]);
    const clockOutHour = parseInt((clock_out ?? "0").split(':')[0]);

    const clockInMinute = parseInt((clock_in ?? "0").split(':')[1]);
    const clockOutMinute = parseInt((clock_out ?? "0").split(':')[1]);
    
    const clockInTime = new Date();
    const clockOutTime = new Date();

    clockInTime.setHours(clockInHour);
    clockInTime.setMinutes(clockInMinute);

    clockOutTime.setHours(clockOutHour);
    clockOutTime.setMinutes(clockOutMinute);

    const diffMs = clockOutTime.getTime() - clockInTime.getTime();
    const totalMinutes = Math.max(0, Math.floor(diffMs / 60000));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const workedHours = parseFloat(`${hours}.${minutes.toString().padStart(2, "0")}`);
    try {
        if(clockId && clock_in && clock_out) {
        await Clocks.updateClock(
          clockId,
          date,
          clock_in,
          clock_out,
          workedHours,
        )
        handleShowSuccessToast();
      } else if(clock_in && clock_out) {
        await Clocks.createClock(
          selectedUser.id,
          date,
          clock_in,
          clock_out,
          workedHours,
        )
        handleShowSuccessToast();
      } else {
        alert('please retry later')
      }
      onClose();
    } catch (error) {
      alert('unable to update')
    }
  }

  const handleShowSuccessToast = () => {
    if(!showSuccessToast) setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 2000)
  }

  return (
    <>
    <div className="overflow-hidden transition absolute bottom-1 left-1/2 ">
      <p className={`${showSuccessToast ? '' : 'translate-y-10'} transition ease-out  bg-green-200 text-green-900 p-2 rounded-lg font-bold`}>success !</p>
    </div>
    <PopupWrapper 
      isOpen={isOpen} 
      onClose={() => {clearData(); onClose();}} 
      title={`Edit clock in & out for ${selectedUser?.first_name} ${selectedUser?.last_name}`}
    >
      <div className="grid grid-cols-2 gap-4">
        <label>Date :</label>
        <input type="date" className='border px-2 rounded mx-2' 
          value={date}
          onChange={(e) => setDate(e.target.value)}
          />
            
        <div>
          <label className="block text-sm font-medium text-blue-800 mb-1">
            New clock in
          </label>
          <input
            type="time"
            name="clockin"
            value={clock_in ?? ""}
            className="w-full px-4 py-2 bg-blue-50 border-2 border-blue-300 rounded-lg
                        text-blue-900 focus:outline-none focus:border-blue-400"
            onChange={(e) => setClock_in(e.target.value)}
          />
        </div>
 
          <div>
            <label className="block text-sm font-medium text-blue-800 mb-1">
              New clock out
            </label>
            <input
              type="time"
              name="clockout"
              value={clock_out ?? ""}
              className="w-full px-4 py-2 bg-blue-50 border-2 border-blue-300 rounded-lg
                         text-blue-900 focus:outline-none focus:border-blue-400"
              onChange={(e) => setClock_out(e.target.value)}
            />
          </div>

          <button
            className='w-full cursor-pointer mt-4 py-3 bg-gray-200 font-medium rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50'
            onClick={clearData}
          >
            clear
          </button>

          <button
            className='w-full cursor-pointer mt-4 py-3 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-default'
            disabled={!clock_out || !clock_in}
            onClick={updateWrapper}
          >
            confirm
          </button>
        </div>
    </PopupWrapper>
    </>
  )
}

export default ClockEdit