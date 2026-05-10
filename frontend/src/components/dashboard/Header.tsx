
import { Bell, UserRound } from 'lucide-react'
import witteveenLogo from '../../assets/witteveen-logo.svg'

type HeaderProps = {
    title: string
}

const Header = ({ title }: HeaderProps) => {
        return (
            <header className="border-b border-[#d7d7d7] bg-white">
                <div className="flex h-16 items-center gap-6 px-8">
                    <div className="flex items-center gap-4">
                        <img src={witteveenLogo} alt="Witteveen+Bos" className="h-6 w-auto" />
                        <span className="text-2xl font-semibold text-[#1f2933]">{title}</span>
                    </div>
                    <div className="ml-auto flex items-center gap-5 text-[#1f2933]">
                        <button type="button" className="cursor-pointer" aria-label="Notifications">
                            <Bell size={18} />
                        </button>
                        <button type="button" className="cursor-pointer" aria-label="Profile">
                            <UserRound size={18} />
                        </button>
                    </div>
                </div>
            </header>
        )
    }
export default Header
