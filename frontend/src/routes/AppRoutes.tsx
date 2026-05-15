// src/routes/AppRoutes.tsx
import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom"

import NewProjectPage from "../pages/NewProjectPage";
import ProjectsPage from "../pages/ProjectsPage.tsx";
import LogInPage from "../pages/LoginPage";
import Sidebar from "../components/common/Sidebar"

function Layout() {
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
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LogInPage />} />
                <Route element={<Layout />}>
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route path="/new-project" element={<NewProjectPage />} />
                </Route>
                <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes
