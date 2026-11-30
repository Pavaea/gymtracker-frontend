import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import RequireAuth from "@/components/require-auth";
import LoginPage from "@/pages/LoginPage";
import WorkoutPage from "@/pages/WorkoutPage";

function App() {
  return (
      <BrowserRouter basename="/gymtracker-frontend">
          <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<RequireAuth />}>
                    <Route path="/workout" element={<WorkoutPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/workout" replace />} />
          </Routes>
      </BrowserRouter>
  )
}
export default App
