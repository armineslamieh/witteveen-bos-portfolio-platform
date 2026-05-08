import { Component } from 'react'
import { Bell, UserRound } from 'lucide-react'
import witteveenLogo from '../../assets/witteveen-logo.svg'
export default class Header extends Component {
    render() {
        return (
            <header className="border-b border-[#d7d7d7] bg-white px-8">
                <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-6">
                    <div className="flex items-center gap-4">
                        <img src={witteveenLogo} alt="Witteveen+Bos" className="h-6 w-auto" />
                        <span className="text-2xl font-semibold text-[#1f2933]">Projects</span>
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
}
