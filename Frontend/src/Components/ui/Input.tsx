import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  type?: string;
  name: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  passwordToggle?: boolean; // pour activer le bouton œil
}

const Input: React.FC<InputProps> = ({
  type = "text",
  value="",
  passwordToggle = false,
  ...props
}) => {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        value={value}
        type={passwordToggle && show ? "text" : type}
        className="w-full px-4 py-2 bg-blue-50 border-2 border-blue-400 rounded-xl text-blue-900 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {passwordToggle && (
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-400 hover:text-blue-600"
        >
          {show ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      )}
    </div>
  );
};

export default Input;
