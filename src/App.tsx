import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "@/components/app-layout";
import RequireAuth from "@/components/require-auth";
import HistoryPage from "@/pages/HistoryPage";
import LoginPage from "@/pages/LoginPage";
import PlateCalculatorPage from "@/pages/PlateCalculatorPage";
import ProfilePage from "@/pages/ProfilePage";
import SignUpPage from "@/pages/SignUpPage";
import SessionDetailPage from "@/pages/SessionDetailPage";
import WorkoutPage from "@/pages/WorkoutPage";

const ProgressPage = lazy(() => import("@/pages/ProgressPage"));

function App() {
  return (
      <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignUpPage />} />
                <Route element={<RequireAuth />}>
                    <Route element={<AppLayout />}>
                        <Route path="/workout" element={<WorkoutPage />} />
                        <Route path="/history" element={<HistoryPage />} />
                        <Route path="/history/:id" element={<SessionDetailPage />} />
                        <Route path="/progress" element={
                            <Suspense>
                                <ProgressPage />
                            </Suspense>
                        } />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/plates" element={<PlateCalculatorPage />} />
                    </Route>
                </Route>
                <Route path="*" element={<Navigate to="/workout" replace />} />
          </Routes>
      </BrowserRouter>
  )
}
export default App
