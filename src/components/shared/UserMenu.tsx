import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSelector } from "react-redux"
import { RootState } from "@/redux/rootReducer"
import { ChevronDown, Link, LogOut, User } from "lucide-react";
import { useRouter } from "next/navigation";

export function UserMenu({ handleLogout, loading }: { handleLogout: () => void, loading: boolean }) {
    const { user } = useSelector((state: RootState) => state.user);
    const router = useRouter()
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    //   onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-3 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
                >
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-sm">
                        {user?.profile_picture ? (
                            <img
                                src={user.profile_picture}
                                alt={user?.name}
                                className="w-8 h-8 object-cover"
                            />
                        ) : (
                            <User size={16} className="text-white" />
                        )}
                    </div>
                    <div className="hidden md:block text-left">
                        <p className="text-sm font-medium">{user?.name}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                    <ChevronDown size={16} className="text-gray-400" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="start">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => router.push("/profile")} className="cursor-pointer">
                        {/* <Link
                            href="/profile"
                            className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors"
                        > */}
                        <User size={16} />
                        <span className="text-sm">Profile</span>
                        {/* </Link> */}
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3  py-2.5 text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                    >
                        <LogOut size={16} />
                        <span className="text-sm">
                            {loading ? "Logging Out ..." : "Logout"}
                        </span>
                    </button>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
