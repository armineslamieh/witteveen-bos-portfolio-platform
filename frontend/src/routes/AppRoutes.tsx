// src/routes/AppRoutes.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom"

import NewProjectPage from "../pages/NewProjectPage";
import ProjectsPage from "../pages/ProjectsPage.tsx";

const AppRoutes = () => {
    return (
        <BrowserRouter>
                <Routes>
                    <Route path="/new-project" element={<NewProjectPage />} />
                    <Route path="/projects/new" element={<NewProjectPage />} />
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route path="/" element={<ProjectsPage />} />
                </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes