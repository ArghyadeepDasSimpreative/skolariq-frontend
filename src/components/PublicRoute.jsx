import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const PublicRoute = ({ children }) => {
  const { userToken, role } = useSelector((state) => state.auth);

  if (userToken) {
    if (role === "0") return <Navigate to="/admin/dashboard" replace />;
    if (role === "1") return <Navigate to="/student/assessments-center" replace />;
    if (role === "2") return <Navigate to="/teacher/dashboard" replace />;
  }

  return children;
};

export default PublicRoute;
