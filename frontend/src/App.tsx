
import './App.css'
import {useState} from "react";
import ProjectTypeCard from "./components/phase-1/ProjectTypeCard";

function App() {

    const [projectType, setProjectType] = useState("non-complex")

  return (
    <>
        <div className="w-full max-w-2/3 bg-white rounded-2xl shadow-md p-10 mx-auto mt-10">
            <ProjectTypeCard
                selected={projectType}
                onChange={setProjectType}
            />
        </div>
    </>
  )
}

export default App
