export const getColorByLastName = (lastName: string | undefined): string => {
  if (!lastName) return "bg-blue-300";
  
  const colors = [
    "bg-red-300",
    "bg-blue-300",
    "bg-green-300",
    "bg-yellow-300",
    "bg-purple-300",
    "bg-pink-300",
    "bg-indigo-300",
    "bg-cyan-300",
  ];
  
  const hash = lastName.charCodeAt(0) + lastName.charCodeAt(lastName.length - 1);
  return colors[hash % colors.length];
};