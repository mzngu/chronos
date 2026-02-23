import React from "react";

interface ButtonProps {
  label: string;
  disposition?: string;
  icon?: any;
  color?: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
  className?: string;
}

const Button = ({
  label,
  disposition = "",
  icon: Icon,
  color = "#d1d5db",
  style,
  ...props
}: ButtonProps) => {
  const isLightColor = color === "white" || color === "#ffffff" || color === "transparent";
  const textColor = isLightColor ? "#1a1a1a" : "#ffffff";

  return (
    <button
      {...props}
      onClick={props.onClick}
      className={`cursor-pointer relative group overflow-hidden flex ${disposition === "row" ? "flex-row" : "flex-col"
        } gap-4 justify-center items-center w-full py-6 px-4 rounded-2xl font-semibold text-lg transition-all duration-300 ease-out transform hover:-translate-y-1 hover:shadow-xl shadow-md border border-gray-100/10`}
      style={{
        backgroundColor: color,
        color: textColor,
        ...style,
      }}
    >
      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {Icon && (
        <div
          className={`p-4 rounded-full bg-white/20 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 ${disposition === "row" ? "order-first" : ""
            }`}
        >
          <Icon size={48} strokeWidth={1.5} />
        </div>
      )}

      <p
        className={`font-bold text-2xl tracking-tight z-10 ${disposition === "row" ? "text-left" : "text-center"
          }`}
      >
        {label}
      </p>
    </button>
  );
};

export default Button;
