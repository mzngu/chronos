import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

const Button: React.FC<ButtonProps> = ({ label, ...props }) => (
  <button
    {...props}
    className="cursor-pointer w-full bg-blue-500 text-white py-3 rounded-xl font-semibold text-lg hover:bg-blue-600 transition-colors shadow-lg mt-6"
  >
    {label}
  </button>
);

export default Button;
