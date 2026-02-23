import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
 
// import pages
import Home from "./Pages/Home";
import AuthPage from "./Pages/AuthPage";
import ProfileEdition from "./Pages/ProfileEdition";
import TeamEdition from "./Pages/TeamEdition";
import GeneralKPIWrapper from "./Pages/GeneralKPIWrapper";

// import composants
import Header from "./Components/Header";
 
// import contextes
import { useAuth } from "./Contexts/AuthContext";
import EmployeesPage from "./Pages/EmployeesPage";
import TeamsPage from "./Pages/TeamsPage";
// auth protection
const ProtectedRoute = ({ isLoggedIn }: { isLoggedIn: boolean }) => {
  return isLoggedIn ? <Outlet /> : <Navigate to="/login" />;
};
// role based proetection
const RoleProtectedRoute = ({ role, location, userId }: { role: string, location: string, userId: number }) => {
  if(location.startsWith("/profile-edit") && !["admin", "manager"].includes(role)) {//empecher l'edition d'un compte qui n'est pas le sien
    try {
      const pathId = parseInt(location.split('/')[2]); // recup l'id dans la route (format : /profile-edit/:id)
      return pathId === userId ? <Outlet /> : <Navigate to={'/'} /> // retour à home
    } catch (error) {
      return <Navigate to={'/'} /> // retour à home
    }
  }
  return role === "manager" || role === "admin" ? <Outlet /> : <Navigate to='/' />
}

const App = () => {
  const { isLoggedIn, userData } = useAuth();
  const location = useLocation();
 
  // chargement si isLoggedIn pas encore défini
  if(isLoggedIn === null) {
    return <div>Loading...</div>;
  }
 
  // Rediriger vers Home si déjà connecté et essaie d'accéder à /login
  if (isLoggedIn && location.pathname === "/login") {
    return <Navigate to="/" replace />;
  }
 
  if (!isLoggedIn && location.pathname !== "/login") {
    return <Navigate to="/login" replace />;
  }
 
  return (
    <div className='min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-blue-100 '>
      {/* Header */}
      {isLoggedIn && <Header />}
 
      <div className='flex flex-grow p-5'>
      <Routes>
        {/* Routes publiques */}
        <Route path="/login" element={<AuthPage />} />
 
        {/* Routes protégées */}
        <Route element={<ProtectedRoute isLoggedIn={isLoggedIn} />}>
          <Route path="/" element={<Home />} />
          <Route element={<RoleProtectedRoute role={userData.role} location={location.pathname} userId={userData?.id ?? null}/>}>
            <Route path="/employee-list" element={<EmployeesPage />} />
            <Route path="/team-list" element={<TeamsPage />} />
            <Route path="/profile-edit/:userId" element={<ProfileEdition />} />
            <Route path="/team-edit/:teamId" element={<TeamEdition />} />
            <Route path="/general-stats" element={<GeneralKPIWrapper />} />
          </Route>
        </Route>
 
        {/* Redirection par défaut */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </div>
    </div>
  );
};
 
export default App;