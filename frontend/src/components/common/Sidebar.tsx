import { useNavigate, useLocation } from "react-router-dom";

const HomeIcon = ({ active }: { active: boolean }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
            d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.55 5.45 21 6 21H9M19 10L21 12M19 10V20C19 20.55 18.55 21 18 21H15M9 21C9 21 9 15 12 15C15 15 15 21 15 21M9 21H15"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={active ? 1 : 0.45}
        />
    </svg>
);

const LayersIcon = ({ active }: { active: boolean }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity={active ? 1 : 0.45} />
        <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity={active ? 1 : 0.45} />
        <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity={active ? 1 : 0.45} />
    </svg>
);

export default function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path: string) => location.pathname === path;
    return (
        <aside
            className="fixed left-0 top-0 h-screen w-[60px] flex flex-col items-center justify-center gap-2"
            style={{ backgroundColor: "rgb(0, 93, 118)" }}
        >
            <button
                onClick={() => navigate("/projects")}
                className={`relative flex items-center justify-center w-11 h-11 rounded-xl transition-all
          ${isActive("/projects") ? "bg-white/20 ring-1 ring-white/25" : "hover:bg-white/10"}`}
            >
                <HomeIcon active={isActive("/projects")} />
                {isActive("/projects") && (
                    <span className="absolute -right-0.5 top-1/2 -translate-y-1/2 w-[3px] h-[18px] rounded-full bg-white/90" />
                )}
            </button>

            <button
                onClick={() => navigate("/new-project")}
                className={`relative flex items-center justify-center w-11 h-11 rounded-xl transition-all
          ${isActive("/new-project") ? "bg-white/20 ring-1 ring-white/25" : "hover:bg-white/10"}`}
            >
                <LayersIcon active={isActive("/new-project")} />
                {isActive("/new-project") && (
                    <span className="absolute -right-0.5 top-1/2 -translate-y-1/2 w-[3px] h-[18px] rounded-full bg-white/90" />
                )}
            </button>
        </aside>
    );
}