
import {useEffect, useState} from "react";
import ProjectTypeCard from "../components/phase-1/ProjectTypeCard";
import FormInput from "../components/common/FormInput.tsx";
import FormSelect from "../components/common/FormSelect.tsx";
import ProjectCodeField from "../components/phase-1/ProjectCodeField.tsx";
import FormTextarea from "../components/common/FormTextarea.tsx";
import ComplexityRating from "../components/phase-1/ComplexityRating.tsx";
import FormButtons from "../components/common/FormButtons"
import Header from "../components/dashboard/Header.tsx";

function App() {

    const [projectCode, setProjectCode] = useState("2354467")
    const [projectType, setProjectType] = useState("non-complex")
    const [projectName, setProjectName] = useState("")
    const [projectShortName, setProjectShortName] = useState("")
    const [country, setCountry] = useState("")
    const [internalContact, setInternalContact] = useState("")
    const [client, setClient] = useState("")
    const [complexityDescription, setComplexityDescription] = useState("")
    const [complexity, setComplexity] = useState("")


    useEffect(() => {
        const fetchProjectCode = async () => {
            try {
                const res = await fetch("http://our-api/generate-code")
                const data = await res.json()
                setProjectCode(data.code)
            } catch (err) {
                console.log("error", err)
            }
        }
        fetchProjectCode()
    }, [])

    const handleSubmit = async () => {
        const formData = {
            code: projectCode ,
            name: projectName,
            short_name: projectShortName,
            country,
            lead_user_id: internalContact,
            client_id: client,
            project_type: projectType,
            complexity_description: complexityDescription,
            complexity_rate: complexity,
        }

        try {
            const res = await fetch("http://our-api", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            })

            const data = await res.json()
            console.log("success", data)

        } catch (err) {
            console.log("error", err)
        }

        {/* now I put this outside the try catch block because
         I want to reset the form, but after we have the api
        working, we can put it inside the try catch block*/}

        setProjectName("")
        setProjectShortName("")
        setCountry("")
        setInternalContact("")
        setClient("")
        setProjectType("non-complex")
        setComplexityDescription("")
        setComplexity("")
    }


    return (
        <>
            <Header title={"New Request"}/>

            <div className="w-full max-w-2/3 bg-white rounded-2xl shadow-md p-10 mx-auto mt-10 mb-10 flex flex-col gap-5">

                <ProjectCodeField code={projectCode} />

                <FormInput label={"project name"} value={projectName} onChange={setProjectName}
                           placeholder={"Enter project name"}
                           required />

                <FormInput label={"project short name"} value={projectShortName} onChange={setProjectShortName}
                           placeholder={"Enter project short name"}/>

                <div className="flex flex-row gap-5 justify-between">
                    <FormSelect
                        label="Country"
                        value={country}
                        onChange={setCountry}
                        placeholder="Select country"
                        options={[
                            { label: "Netherlands", value: "NL" },
                            { label: "Germany", value: "DE" },
                            { label: "Belgium", value: "BE" },
                        ]}
                        required
                    />
                    <FormSelect
                        label="internal contact"
                        value={internalContact}
                        onChange={setInternalContact}
                        placeholder="Select Internal Contact"
                        options={[
                            { label: "Armin", value: "ar" },
                            { label: "Armin 2", value: "ar2" },
                            { label: "Armin 3", value: "ar3" },
                        ]}
                        required
                    />
                </div>

                <FormSelect
                    label="Client"
                    value={client}
                    onChange={setClient}
                    placeholder="Select Client"
                    options={[
                        { label: "Armin", value: "ar" },
                        { label: "Armin 2", value: "ar2" },
                        { label: "Armin 3", value: "ar3" },
                    ]}
                    required
                />

                <ProjectTypeCard
                    selected={projectType}
                    onChange={setProjectType}
                />

                {projectType === "complex" && (
                    <div className="flex flex-col gap-5">
                        <FormTextarea
                            label="Why this project is complex?"
                            value={complexityDescription}
                            onChange={setComplexityDescription}
                            placeholder="Explain why..."
                            required
                        />
                        <ComplexityRating
                            selected={complexity}
                            onChange={setComplexity}
                        />
                    </div>
                )}
                <FormButtons
                    onCancel={() => console.log("cancelled")}
                    onSubmit={() => handleSubmit()}
                />
            </div>
        </>
    )
}

export default App
