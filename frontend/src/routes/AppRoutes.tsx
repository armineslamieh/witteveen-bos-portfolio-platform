// src/routes/AppRoutes.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { QueryClientProvider, QueryClient } from "@tanstack/react-query"

import NewProjectPage from "../pages/NewProjectPage";
import ProjectsPage from "../pages/ProjectsPage.tsx";
import ProjectDetailPage from "../pages/ProjectDetailPage.tsx";
import ApprovalsPage from "../pages/ApprovalsPage.tsx";
import Sidebar from "../components/common/Sidebar"
import { useAuthStore } from "../store/authStore"

const queryClient = new QueryClient();

const ProtectedRoute = ({ children, requiredRole }: { children: React.ReactNode, requiredRole?: string }) => {
  const { user } = useAuthStore();
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" />;
  }
  
  return <>{children}</>;
};

const AppRoutes = () => {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Sidebar />
                <div className="pl-[60px]">
                <Routes>
                        <Route path="/new-project" element={<NewProjectPage />} />
                        <Route path="/" element={<ProjectsPage />} />
                        <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
                        <Route 
                            path="/approvals" 
                            element={
                                <ProtectedRoute requiredRole="DEPARTMENT_LEADER">
                                    <ApprovalsPage />
                                </ProtectedRoute>
                            } 
                        />
                    </Routes>
                </div>
            </BrowserRouter>
        </QueryClientProvider>
    )
}

export default AppRoutes