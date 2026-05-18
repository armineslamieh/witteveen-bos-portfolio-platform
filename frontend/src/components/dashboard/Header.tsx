
import { Bell, UserRound, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import witteveenLogo from '../../assets/witteveen-logo.svg'
import { useAuthStore } from '../../store/authStore'

type HeaderProps = {
    title: string
}

const Header = ({ title }: HeaderProps) => {
    const navigate = useNavigate()
    const { user, logout } = useAuthStore()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const getRoleLabel = (role: string) => {
        const roleMap: Record<string, string> = {
            'PROJECT_LEADER': 'Project Leader',
            'PROJECT_MANAGER': 'Project Manager',
            'DIRECTOR': 'Director',
            'TEAM_MEMBER': 'Team Member',
            'DEPARTMENT_LEADER': 'Department Leader',
        }
        return roleMap[role] || role
    }

    return (
        <header className="border-b border-[#e5e4e7] bg-white">
            <div className="flex h-16 items-center gap-6 px-8">
                <div className="flex items-center gap-4">
                    <img src={witteveenLogo} alt="Witteveen+Bos" className="h-6 w-auto" />
                    <span className="text-2xl font-semibold text-[#1f2933]">{title}</span>
                </div>
                <div className="ml-auto flex items-center gap-6">
                    <button type="button" className="cursor-pointer text-[#1f2933] hover:opacity-75" aria-label="Notifications">
                        <Bell size={18} />
                    </button>
                    {user && (
                        <div className="flex items-center gap-4 border-l border-[#e5e4e7] pl-6">
                            <div className="flex items-center gap-2">
                                <UserRound size={18} className="text-[#1f2933]" />
                                <div className="text-sm">
                                    <p className="font-semibold text-[#1f2933]">{user.username}</p>
                                    <p className="text-xs text-[#8390a3]">{getRoleLabel(user.role)}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="ml-4 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white bg-[#1D6A8B] hover:opacity-95 transition-opacity"
                                aria-label="Logout"
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}
export default Header
