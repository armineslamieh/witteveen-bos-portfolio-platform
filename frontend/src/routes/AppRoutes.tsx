// src/routes/AppRoutes.tsx
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom"
import { QueryClientProvider, QueryClient } from "@tanstack/react-query"

import NewProjectPage from "../pages/NewProjectPage"
import ProjectsPage from "../pages/ProjectsPage.tsx"
import ProjectDetailPage from "../pages/ProjectDetailPage.tsx"
import ApprovalsPage from "../pages/ApprovalsPage.tsx"
import ProposalPage from "../pages/ProposalPage.tsx"
import LoginPage from "../pages/LoginPage"
import Sidebar from "../components/common/Sidebar"
import { useAuthStore } from "../store/authStore"

const queryClient = new QueryClient()

const ProtectedRoute = ({ children, requiredRole }: { children: React.ReactNode; requiredRole?: string }) => {
    const { isAuthenticated, user, logout } = useAuthStore()
    const currentUser = user

    if (!isAuthenticated()) {
        if (currentUser) {
            logout()
        }
        return <Navigate to="/login" replace />
    }

    if (!currentUser) {
        return <Navigate to="/login" replace />
    }

    if (requiredRole && currentUser.role !== requiredRole) {
        return <Navigate to="/" replace />
    }

    return <>{children}</>
}

const Layout = () => {
    return (
        <>
            <Sidebar />
            <div className="pl-[60px]">
                <Outlet />
            </div>
        </>
    )
}

const AppRoutes = () => {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route
                        element={
                            <ProtectedRoute>
                                <Layout />
                            </ProtectedRoute>
                        }
                    >
                        <Route path="/" element={<ProjectsPage />} />
                        <Route path="/new-project" element={<NewProjectPage />} />
                        <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
                        <Route path="/projects/:projectId/proposal" element={<ProposalPage />} />
                        <Route
                            path="/approvals"
                            element={
                                <ProtectedRoute requiredRole="DEPARTMENT_LEADER">
                                    <ApprovalsPage />
                                </ProtectedRoute>
                            }
                        />
                    </Route>
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    )
}

export default AppRoutes
