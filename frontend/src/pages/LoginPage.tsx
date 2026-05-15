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
        navigate('/', { replace: true })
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
                <div className="flex flex-col gap-1">
                    <label
                        style={{ letterSpacing: '1.54px' }}
                        className="text-[11px] font-bold text-[#3B4A57] uppercase"
                    >
                        password <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={'••••••••'}
                        className="w-full p-3 rounded-lg bg-[#e8e2da] border border-transparent outline-none focus:border-accent text-[#1d3c4b] placeholder:text-[#b0a89f]"
                        required
                    />
                </div>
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
