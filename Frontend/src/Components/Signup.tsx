import React from "react";
import Input from "./ui/Input";
import Button from "./ui/Button";

interface SignupFormProps {
  data: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    password: string;
    confirmPassword: string;
    role?: string;
    expectedClockIn: string;
    expectedClockOut: string;
    teamId: number | undefined;
  };
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: () => void;
  label: string;
  fullEdit: boolean;
  teamList?: any[];
}

const Signup: React.FC<SignupFormProps> = ({ data, onChange, onSubmit, label, fullEdit, teamList }) => {
  return (
    <div className="flex flex-col gap-2 w-4/12">
      <Input
        autoComplete='off'
        name="firstName"
        placeholder="First Name"
        value={data.firstName}
        onChange={onChange}
      />
      <Input
        autoComplete='off'
        name="lastName"
        placeholder="Last Name"
        value={data.lastName}
        onChange={onChange}
      />
      <Input
        autoComplete='off'
        name="email"
        type="email"
        placeholder="Email"
        value={data.email}
        onChange={onChange}
      />
       <Input
        autoComplete='off'
        name="phoneNumber"
        placeholder="phone number"
        value={data.phoneNumber}
        onChange={onChange}
      />
      <Input
        autoComplete='off'
        name="password"
        placeholder="Password"
        type="password"
        value={data.password}
        onChange={onChange}
        passwordToggle
      />
      <Input
        autoComplete='off'
        name="confirmPassword"
        placeholder="Re-enter Password"
        type="password"
        value={data.confirmPassword}
        onChange={onChange}
        passwordToggle
      />
    {fullEdit &&
    <>
      <select className="w-full px-4 py-2 bg-blue-50 border-2 border-blue-400 rounded-xl text-blue-900 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        name="role"
        value={data.role}
        onChange={onChange}
      >
        <option value="" disabled>role</option>
        <option value="manager">manager</option>
        <option value="employee">employee</option>
      </select>

      {
        teamList &&
        <select className="w-full px-4 py-2 bg-blue-50 border-2 border-blue-400 rounded-xl text-blue-900 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          name='teamId'
          value={data.teamId}
          onChange={onChange}
        >
          <option value={-1}>no team</option>
          {teamList.map(team => 
            <option key={team.id} value={team.id}>{team.name}</option>
          )}
        </select>
      }

      <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-blue-800 mb-1">
              Expected Clock In
            </label>
            <input
              type="time"
              name="expectedClockIn"
              value={data.expectedClockIn}
              className="w-full px-4 py-2 bg-blue-50 border-2 border-blue-300 rounded-lg
                         text-blue-900 focus:outline-none focus:border-blue-400"
              onChange={onChange}
            />
          </div>
 
          <div>
            <label className="block text-sm font-medium text-blue-800 mb-1">
              Expected Clock Out
            </label>
            <input
              type="time"
              name="expectedClockOut"
              value={data.expectedClockOut}
              className="w-full px-4 py-2 bg-blue-50 border-2 border-blue-300 rounded-lg
                         text-blue-900 focus:outline-none focus:border-blue-400"
              onChange={onChange}
            />
          </div>
        </div>

    </>
    }

      <Button label={label} onClick={onSubmit} />
    </div>
  );
};

export default Signup;
