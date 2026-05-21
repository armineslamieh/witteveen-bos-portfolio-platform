import { useNavigate, useLocation } from "react-router-dom";
import { usePendingApprovals } from "../../hooks/useApprovals";
import { useAuthStore } from "../../store/authStore";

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

const ClipboardCheckIcon = ({ active }: { active: boolean }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
            d="M9 3H7C5.9 3 5 3.9 5 5V21C5 22.1 5.9 23 7 23H17C18.1 23 19 22.1 19 21V5C19 3.9 18.1 3 17 3H15M9 3C9 2.45 9.45 2 10 2H14C14.55 2 15 2.45 15 3M9 3H15M10 10L13 13L17 9"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={active ? 1 : 0.45}
        />
    </svg>
);

export default function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const isDepartmentLeader = user?.role === "DEPARTMENT_LEADER";
    const { data: pendingApprovals = [] } = usePendingApprovals(isDepartmentLeader);

    const isActive = (path: string) => location.pathname === path;
    const pendingCount = pendingApprovals.filter((a) => a.status === "PENDING").length;

    return (
        <aside
            className="fixed left-0 top-0 h-screen w-[60px] flex flex-col items-center justify-center gap-2"
            style={{ backgroundColor: "rgb(0, 93, 118)" }}
        >
            <button
                onClick={() => navigate("/")}
                                title="Projects"
                                aria-label="Projects"
                className={`relative flex items-center justify-center w-11 h-11 rounded-xl transition-all
          ${isActive("/") ? "bg-white/20 ring-1 ring-white/25" : "hover:bg-white/10"}`}
            >
                <HomeIcon active={isActive("/")} />
                {isActive("/") && (
                    <span className="absolute -right-0.5 top-1/2 -translate-y-1/2 w-[3px] h-[18px] rounded-full bg-white/90" />
                )}
            </button>

            <button
                onClick={() => navigate("/new-project")}
                                title="New Project"
                                aria-label="New Project"
                className={`relative flex items-center justify-center w-11 h-11 rounded-xl transition-all
          ${isActive("/new-project") ? "bg-white/20 ring-1 ring-white/25" : "hover:bg-white/10"}`}
            >
                <LayersIcon active={isActive("/new-project")} />
                {isActive("/new-project") && (
                    <span className="absolute -right-0.5 top-1/2 -translate-y-1/2 w-[3px] h-[18px] rounded-full bg-white/90" />
                )}
            </button>

            {isDepartmentLeader && (
                <button
                    onClick={() => navigate("/approvals")}
                                        title="Approvals"
                                        aria-label="Approvals"
                    className={`relative flex items-center justify-center w-11 h-11 rounded-xl transition-all
              ${isActive("/approvals") ? "bg-white/20 ring-1 ring-white/25" : "hover:bg-white/10"}`}
                >
                    <ClipboardCheckIcon active={isActive("/approvals")} />
                    {pendingCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-red-500 text-white rounded-full text-xs font-bold">
                            {pendingCount > 9 ? "9+" : pendingCount}
                        </span>
                    )}
                    {isActive("/approvals") && (
                        <span className="absolute -right-0.5 top-1/2 -translate-y-1/2 w-[3px] h-[18px] rounded-full bg-white/90" />
                    )}
                </button>
            )}
        </aside>
    );
}