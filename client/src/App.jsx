import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Analytics from "./pages/admin/Analytics";
import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";
import PostDrive from "./pages/recruiter/PostDrive";
import StudentDashboard from "./pages/student/StudentDashboard";
import Drives from "./pages/student/Drives";
import Tracker from "./pages/student/Tracker";
import CampusFeed from "./pages/student/CampusFeed";
import Offers from "./pages/student/Offers";
import Profile from "./pages/student/Profile";

const App = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute roles={["admin"]}>
              <Analytics />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recruiter"
          element={
            <ProtectedRoute roles={["recruiter"]}>
              <RecruiterDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recruiter/post-drive"
          element={
            <ProtectedRoute roles={["recruiter"]}>
              <PostDrive />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student"
          element={
            <ProtectedRoute roles={["student"]}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/drives"
          element={
            <ProtectedRoute roles={["student"]}>
              <Drives />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/tracker"
          element={
            <ProtectedRoute roles={["student"]}>
              <Tracker />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/feed"
          element={
            <ProtectedRoute roles={["student"]}>
              <CampusFeed />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/offers"
          element={
            <ProtectedRoute roles={["student"]}>
              <Offers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <ProtectedRoute roles={["student"]}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;