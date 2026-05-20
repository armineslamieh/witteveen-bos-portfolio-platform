import { useState } from "react";
import FormInput from "../components/common/FormInput.tsx";
import FormSelect from "../components/common/FormSelect.tsx";
import ProjectCodeField from "../components/phase-1/ProjectCodeField.tsx";
import FormButtons from "../components/common/FormButtons"
import Header from "../components/dashboard/Header.tsx";
import { client as apiClient } from "../api/client";
import { useClientOptions, useProjectLeaderOptions } from "../hooks/useLookups";
import { COUNTRY_OPTIONS } from '../constants/countries'
import Select from 'react-select'
import { getFlagSrc } from '../constants/flags'
import type { Phase } from '../types/approval'

function App() {

    const [projectName, setProjectName] = useState("")
    const [projectShortName, setProjectShortName] = useState("")
    const [country, setCountry] = useState("")
    const [internalContact, setInternalContact] = useState("")
    const [client, setClient] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [requestSubmitted, setRequestSubmitted] = useState(false)
    const [requestResponse, setRequestResponse] = useState<any>(null)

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

    const handleSubmit = async () => {
        if (isSubmitting) return
        if (!projectName || !country || !internalContact || !client) {
            return
        }

        setIsSubmitting(true)

        const formData = {
            name: projectName,
            shortName: projectShortName,
            description: null,
            clientId: Number(client),
            leadUserId: Number(internalContact),
            country,
            phase: 'NEW_REQUEST' as Phase,
            isComplex: false,
            complexityRating: null,
            complexityDescription: null,
            budget: null,
            budgetSpent: null,
            memberIds: [],
        }

        try {
            // Post to the new initial-request endpoint. Backend will hold until risks/approval.
            const { data } = await apiClient.post("/api/projects/request", formData)
            console.log("request submitted", data)
            setRequestSubmitted(true)
            setRequestResponse(data)

            // clear form for UX
            setProjectName("")
            setProjectShortName("")
            setCountry("")
            setInternalContact("")
            setClient("")

        } catch (err) {
            console.log("error", err)
        } finally {
            setIsSubmitting(false)
        }
    }


    const displayedProjectCode = requestResponse?.code ? String(requestResponse.code) : "AUTO"

    return (
        <>
            <Header title={"New Request"}/>

            <div className="w-full max-w-2/3 bg-white rounded-2xl shadow-md p-10 mx-auto mt-10 mb-10 flex flex-col gap-5">

                {requestSubmitted && (
                    <div className="rounded-md border border-[#e5e4e7] bg-[#f8fafb] p-4 text-sm text-[#0f172a]">
                        Your project request has been submitted and is pending department leader review.
                        {requestResponse?.code ? <span className="ml-2 font-bold">Project #{requestResponse.code}</span> : null}
                    </div>
                )}

                <ProjectCodeField code={displayedProjectCode} />

                <FormInput label={"project name"} value={projectName} onChange={setProjectName}
                           placeholder={"Enter project name"}
                           required />

                <FormInput label={"project short name"} value={projectShortName} onChange={setProjectShortName}
                           placeholder={"Enter project short name"}/>

                <div className="flex flex-row gap-5 justify-between">
                    <div className="w-1/2">
                        <label style={{ letterSpacing: '1.54px' }} className="text-[11px] font-bold text-[#3B4A57] uppercase mb-2">Country</label>
                        {/* react-select with custom option rendering (SVG + emoji) */}
                        {/** Option and SingleValue renderers inline to keep styling consistent */}
                        {(() => {
                            

                            return (
                                <Select
                                    options={COUNTRY_OPTIONS}
                                    getOptionValue={(o: any) => o.value}
                                    value={COUNTRY_OPTIONS.find((c) => c.value === country) ?? null}
                                    onChange={(opt: any) => setCountry(opt ? opt.value : '')}
                                    classNamePrefix="react-select"
                                    formatOptionLabel={(option: any, { context }: any) => {
                                        const isValue = context === 'value'
                                        return (
                                            <div className={`flex items-center gap-2 ${isValue ? 'text-sm' : ''}`}>
                                                {option.iso && getFlagSrc(option.iso) ? (
                                                    <img src={getFlagSrc(option.iso)} alt={option.label} className="h-4 w-6 object-cover" />
                                                ) : null}
                                                {option.emoji ? <span>{option.emoji}</span> : null}
                                                <span className="text-sm">{option.label}</span>
                                            </div>
                                        )
                                    }}
                                    styles={{
                                        control: (provided) => ({
                                            ...provided,
                                            borderRadius: 8,
                                            borderColor: '#e5e4e7',
                                            backgroundColor: '#f4f3ec',
                                            padding: '2px',
                                        }),
                                        singleValue: (provided) => ({ ...provided, color: '#1f2933' }),
                                        option: (provided, state) => ({
                                            ...provided,
                                            backgroundColor: state.isSelected ? '#f4f3ec' : provided.backgroundColor,
                                            color: '#1f2933',
                                        }),
                                    }}
                                    isSearchable
                                    components={{ DropdownIndicator: () => (
                                        <div className="pr-2"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3B4A57" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"></path></svg></div>
                                    ) }}
                                />
                            )
                        })()}

                    </div>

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
                <FormButtons
                    onCancel={() => console.log("cancelled")}
                    onSubmit={() => handleSubmit()}
                    submitLabel={isSubmitting ? 'Submitting...' : requestSubmitted ? 'Submitted' : 'Submit Request'}
                    cancelLabel={'Cancel'}
                />
            </div>
        </>
    )
}

export default App
