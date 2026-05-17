import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/dashboard/Header.tsx'
import FormInput from '../components/common/FormInput.tsx'
import FormButtons from '../components/common/FormButtons'
import { client } from '../api/client'
import { useAuthStore } from '../store/authStore'
import type { AuthUser } from '../types/approval'

type LoginResponse = {
    token: string
    userId: number
    username: string
    fullName: string
    email: string
    role: AuthUser['role']
}

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const navigate = useNavigate()
    const { setUser, user } = useAuthStore()

    useEffect(() => {
        if (user) {
            navigate('/', { replace: true })
        }
    }, [navigate, user])

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (!email || !password) {
            setError('Please enter email and password.')
            return
        }

        setIsSubmitting(true)
        setError(null)

        try {
            const { data } = await client.post<LoginResponse>('/api/auth/login', {
                username: email,
                password,
            })

            setUser({
                id: data.userId,
                username: data.username,
                fullName: data.fullName,
                email: data.email,
                role: data.role,
                token: data.token,
            })

            navigate('/', { replace: true })
        } catch {
            setError('Login failed. Check credentials and try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <>
            <Header title={'Log in'} />

            <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-10 mx-auto mt-10 mb-10 flex flex-col gap-5">
                <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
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
                            autoComplete="current-password"
                        />
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    <FormButtons
                        onCancel={() => {
                            setEmail('')
                            setPassword('')
                            setError(null)
                        }}
                        onSubmit={() => undefined}
                        submitLabel={isSubmitting ? 'Signing in...' : 'Sign in'}
                        cancelLabel={'Clear'}
                    />
                </form>
            </div>
        </>
    )
}
