// src/routes/AppRoutes.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom"

import NewProjectPage from "../pages/NewProjectPage";

const AppRoutes = () => {
    return (
        <BrowserRouter>
                <Routes>
                    <Route path="/new-project" element={<NewProjectPage />} />
                </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes