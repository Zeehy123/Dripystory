import Editor from "./pages/Editor";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth";
import AuthPage from "./pages/AuthPage";
import Shelf from "./pages/Shelf";

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash">✒️</div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <AuthPage mode="login" />}
      />
      <Route
        path="/register"
        element={
          user ? <Navigate to="/" replace /> : <AuthPage mode="register" />
        }
      />
      <Route
        path="/"
        element={
          <Protected>
            <Shelf />
          </Protected>
        }
      />

      <Route
        path="/write/:id"
        element={
          <Protected>
            <Editor />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
