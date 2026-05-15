// src/routes/AppRoutes.tsx
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom"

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
                    <Route path="/" element={<ProjectsPage />} />
                    <Route path="/new-project" element={<NewProjectPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes
