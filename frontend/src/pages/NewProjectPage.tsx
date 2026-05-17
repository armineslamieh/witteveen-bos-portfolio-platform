import { useState } from "react";
import ProjectTypeCard from "../components/phase-1/ProjectTypeCard";
import FormInput from "../components/common/FormInput.tsx";
import FormSelect from "../components/common/FormSelect.tsx";
import ProjectCodeField from "../components/phase-1/ProjectCodeField.tsx";
import FormTextarea from "../components/common/FormTextarea.tsx";
import ComplexityRating from "../components/phase-1/ComplexityRating.tsx";
import FormButtons from "../components/common/FormButtons"
import Header from "../components/dashboard/Header.tsx";
import { client as apiClient } from "../api/client";
import { useClientOptions, useProjectLeaderOptions } from "../hooks/useLookups";

const countryOptions = [
    { label: "Netherlands", value: "Netherlands" },
    { label: "Germany", value: "Germany" },
    { label: "Belgium", value: "Belgium" },
];

function App() {

    const [projectCode] = useState("AUTO")
    const [projectType, setProjectType] = useState("non-complex")
    const [projectName, setProjectName] = useState("")
    const [projectShortName, setProjectShortName] = useState("")
    const [country, setCountry] = useState("")
    const [internalContact, setInternalContact] = useState("")
    const [client, setClient] = useState("")
    const [complexityDescription, setComplexityDescription] = useState("")
    const [complexity, setComplexity] = useState("")

    const {
        data: internalContacts = [],
        isLoading: isContactsLoading,
        error: contactsError,
    } = useProjectLeaderOptions()

    const {
        data: clients = [],
        isLoading: isClientsLoading,
        error: clientsError,
    } = useClientOptions()

    const internalContactOptions = internalContacts.map((contact) => ({
        label: contact.name,
        value: String(contact.id),
    }))

    const clientOptions = clients.map((client) => ({
        label: client.name,
        value: String(client.id),
    }))

    const complexityToEnum: Record<string, "LOW" | "MEDIUM" | "HIGH" | "VERY_HIGH"> = {
        Low: "LOW",
        Medium: "MEDIUM",
        High: "HIGH",
        "Very High": "VERY_HIGH",
    }

    const handleSubmit = async () => {
        if (!projectName || !country || !internalContact || !client) {
            return
        }

        const formData = {
            name: projectName,
            shortName: projectShortName,
            description: null,
            clientId: Number(client),
            leadUserId: Number(internalContact),
            phase: "NEW_REQUEST",
            isComplex: projectType === "complex",
            country,
            budget: null,
            budgetSpent: null,
            complexityRating: projectType === "complex" && complexity ? complexityToEnum[complexity] : null,
            complexityDescription: projectType === "complex" ? complexityDescription : null,
            memberIds: [],
        }

        try {
            const { data } = await apiClient.post("/api/projects", formData)
            console.log("success", data)

        } catch (err) {
            console.log("error", err)
        }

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
                        options={countryOptions}
                        required
                    />
                    <FormSelect
                        label="internal contact"
                        value={internalContact}
                        onChange={setInternalContact}
                        placeholder="Select Internal Contact"
                        options={internalContactOptions}
                        required
                    />
                </div>

                {internalContactOptions.length === 0 && (
                    <p className="text-xs text-[#3B4A57]">
                        {isContactsLoading
                            ? "Loading internal contacts..."
                            : contactsError
                                ? "Could not load internal contacts from backend."
                                : "No internal contacts available."}
                    </p>
                )}

                <FormSelect
                    label="Client"
                    value={client}
                    onChange={setClient}
                    placeholder="Select Client"
                    options={clientOptions}
                    required
                />

                {clientOptions.length === 0 && (
                    <p className="text-xs text-[#3B4A57]">
                        {isClientsLoading
                            ? "Loading clients..."
                            : clientsError
                                ? "Could not load clients from backend."
                                : "No clients available."}
                    </p>
                )}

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
