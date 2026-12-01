import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { logout } from "@/store/authSlice";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOutIcon, SettingsIcon, UserIcon, Search } from "lucide-react"; // Imported Search icon for clean styling
import { Button } from "@/components/ui/button";
import { setTheme } from "@/store/themeSlice";
import { toast } from "sonner";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export function Navbar() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const location = useLocation();

    const user = useSelector((state) => state.auth.user);
    const [searchVal, setSearchVal] = useState("");

    const currentPath = location.pathname;
    const isVideosPage = currentPath === "/videos";
    const isTweetsPage = currentPath === "/tweets";

    const logoutHander = async () => {
        try {
            const res = await axios.post("/api/v1/users/logout");
            if (res.status === 200) {
                sessionStorage.removeItem("videotube.auth.user");
                dispatch(logout());
                toast.success("Logged out successfully!");
                navigate("/");
            }
        } catch (error) {
            console.error("Logout failed:", error);
            toast.error("Logout failed. Please try again.");
        }
    };

    return (
        <header className="sticky top-0 z-50 border-b border-violet-100/80 bg-[rgba(252,251,255,0.82)] backdrop-blur-xl dark:border-cyan-800/80 dark:bg-[rgba(0,0,0,0.82)]">
            <div className="mx-auto grid w-full max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-x-4 px-3 py-2 sm:px-6 md:py-2 lg:px-8">
                
                {/* 1. Logo */}
                <Link to="/" className="text-sm font-medium leading-none outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-cyan-900 font-heading text-sm font-semibold text-white shadow-lg shadow-violet-700/20 transition-transform duration-300">
                        VTube
                    </span>
                </Link>

                {/* 2. Inline Interactive Navigation Row */}
                <nav className="flex items-center justify-center gap-4 transition-all duration-500 ease-in-out">
                    
                    {/* --- VIDEOS ELEMENT --- */}
                    <div 
                        className={`relative flex items-center transition-all duration-500 ease-in-out ${
                            isVideosPage ? "w-48 sm:w-64" : "w-20"
                        }`}
                    >
                        {isVideosPage ? (
                            <div className="relative w-full flex items-center animate-in fade-in zoom-in-95 duration-200">
                                <Search className="absolute left-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                                <Input
                                    type="search"
                                    value={searchVal}
                                    onChange={(e) => setSearchVal(e.target.value)}
                                    placeholder="Search videos..."
                                    aria-label="Search videos"
                                    className="h-9 w-full rounded-full border-violet-200 bg-white/60 pl-9 pr-3 text-sm text-foreground shadow-sm outline-none transition-all placeholder:text-muted-foreground focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 dark:border-cyan-800 dark:bg-black/40 dark:text-white"
                                />
                            </div>
                        ) : (
                            <Button 
                                variant="link" 
                                onClick={() => { navigate("/videos"); setSearchVal(""); }}
                                className="w-full text-center font-medium text-muted-foreground hover:text-cyan-700 dark:hover:text-cyan-400"
                            >
                                Videos
                            </Button>
                        )}
                    </div>

                    {/* --- TWEETS ELEMENT --- */}
                    <div 
                        className={`relative flex items-center transition-all duration-500 ease-in-out ${
                            isTweetsPage ? "w-48 sm:w-64" : "w-20"
                        }`}
                    >
                        {isTweetsPage ? (
                            <div className="relative w-full flex items-center animate-in fade-in zoom-in-95 duration-200">
                                <Search className="absolute left-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                                <Input 
                                    type="search"
                                    value={searchVal}
                                    onChange={(e) => setSearchVal(e.target.value)}
                                    placeholder="Search tweets..."
                                    aria-label="Search tweets"
                                    className="h-9 w-full rounded-full border-violet-200 bg-white/60 pl-9 pr-3 text-sm text-foreground shadow-sm outline-none transition-all placeholder:text-muted-foreground focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 dark:border-cyan-800 dark:bg-black/40 dark:text-white"
                                />
                            </div>
                        ) : (
                            <Button 
                                variant="link" 
                                onClick={() => { navigate("/tweets"); setSearchVal(""); }}
                                className="w-full text-center font-medium text-muted-foreground hover:text-cyan-700 dark:hover:text-cyan-400"
                            >
                                Tweets
                            </Button>
                        )}
                    </div>

                </nav>

                {/* 3. Right Profile & Settings Controls */}
                <div className="flex items-center justify-end gap-2">
                    <Button variant="default" onClick={() => dispatch(setTheme())}>
                        <svg xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4.5"><path stroke="none" d="M0 0h24v24H0z" fill="none"></path><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"></path><path d="M12 3l0 18"></path><path d="M12 9l4.65 -4.65"></path><path d="M12 14.3l7.37 -7.37"></path><path d="M12 19.6l8.85 -8.85"></path></svg>
                    </Button>
                    {user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                aria-label="Open user menu"
                                className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                            >
                                <Avatar>
                                    <AvatarImage
                                        src={user?.avatar}
                                        alt={user?.username || "User Avatar"}
                                        className="grayscale"
                                    />
                                    <AvatarFallback>{user?.username?.charAt(0).toUpperCase() || "U"}</AvatarFallback>
                                </Avatar>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                                    <UserIcon />
                                    Profile
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => navigate("/settings")}>
                                    <SettingsIcon />
                                    Settings
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive" onClick={logoutHander}>
                                    <LogOutIcon />
                                    Log out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <div className="flex gap-2">
                            <Button variant="link" onClick={() => navigate("/login")}>Sign In</Button>
                            <Button variant="link" onClick={() => navigate("/signup")}>Sign Up</Button>
                        </div>
                    )}
                </div>

            </div>
        </header>
    );
}
