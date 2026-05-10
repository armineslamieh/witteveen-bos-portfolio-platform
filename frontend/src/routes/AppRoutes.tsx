// src/routes/AppRoutes.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom"

import NewProjectPage from "../pages/NewProjectPage";
import ProjectsPage from "../pages/ProjectsPage.tsx";
import Sidebar from "../components/common/Sidebar"

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Sidebar />
            <div className="pl-[60px]">
            <Routes>
                    <Route path="/new-project" element={<NewProjectPage />} />
                    <Route path="/" element={<ProjectsPage />} />
                </Routes>
            </div>
        </BrowserRouter>
    )
}

export default AppRoutes