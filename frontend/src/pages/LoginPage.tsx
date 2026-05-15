import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/dashboard/Header.tsx'
import FormInput from '../components/common/FormInput.tsx'
import FormButtons from '../components/common/FormButtons'

export default function LogInPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const navigate = useNavigate()

    function handleSubmit() {
        navigate('/projects', { replace: true })
    }

    return (
        <>
            <Header title={'Log in'} />

            <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-10 mx-auto mt-10 mb-10 flex flex-col gap-5">
                <FormInput
                    label={'email'}
                    value={email}
                    onChange={setEmail}
                    placeholder={'you@example.com'}
                    required
                />
                <FormInput
                    label={'password'}
                    type="password"
                    value={password}
                    onChange={setPassword}
                    placeholder={'••••••••'}
                    required
                />
                <FormButtons
                    onCancel={() => {
                        setEmail('')
                        setPassword('')
                    }}
                    onSubmit={handleSubmit}
                    submitLabel={'Sign in'}
                    cancelLabel={'Clear'}
                />
            </div>
        </>
    )
}
