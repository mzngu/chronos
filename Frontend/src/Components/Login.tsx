import React from "react";
import Input from "./ui/Input";
import Button from "./ui/Button";

interface LoginFormProps {
  data: { email: string; password: string };
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
}

const Login: React.FC<LoginFormProps> = ({ data, onChange, onSubmit }) => {
  return (
    <div className="space-y-4">
      <Input
        name="email"
        placeholder="Email"
        value={data.email}
        onChange={onChange}
      />
      <Input
        name="password"
        placeholder="Password"
        type="password"
        value={data.password}
        onChange={onChange}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onSubmit();
          }
        }}
        passwordToggle
      />
      <Button label="Login" onClick={onSubmit} />
    </div>
  );
};

export default Login;
