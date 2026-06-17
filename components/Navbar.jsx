
import { supabase } from "@/services/superbaseClient";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "./ui/button";
import { Menu, X } from "lucide-react";

function Navbar() {
    const [user, setUser] = useState(null)
    const [menuOpen, setMenuOpen] = useState(false)
    const router = useRouter()

    useEffect(() => {

        const getUser = async () => {

            const { data } = await supabase.auth.getUser()
            setUser(data.user)

            const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
                setUser(session?.user || null)
            })

            return () => listener.subscription.unsubscribe()
        }

        getUser()

    }, [])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        setUser(null)
        router.push("/")
    }

    return (
        <div>
            <nav className="fixed top-0 w-full z-50 backdrop-blur-xl bg-black/40 border-b border-white/10">

                <div className="max-w-7xl mx-auto px-6 md:px-8 py-4 flex justify-between items-center">

                    <Link href="/" className="text-xl md:text-2xl font-bold text-blue-400">
                        AI Interview
                    </Link>

                    {/* desktop */}

                    <div className="hidden md:flex items-center gap-6">

                        {user ? (
                            <>
                                <span className="text-gray-300">
                                    {user.user_metadata?.full_name?.split(" ")[0]}
                                </span>

                                <Button
                                    onClick={handleLogout}
                                    className="bg-blue-500 hover:bg-blue-600"
                                >
                                    Logout
                                </Button>
                            </>
                        ) : (
                            <Link href="/auth">
                                <Button className="bg-blue-500 hover:bg-blue-600">
                                    Login
                                </Button>
                            </Link>
                        )}

                    </div>

                    {/* hamburger */}

                    <button
                        className="md:hidden"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        {menuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>

                </div>

                {/* mobile menu */}

                {menuOpen && (

                    <div className="md:hidden bg-black/95 border-t border-white/10">

                        <div className="flex flex-col items-center gap-6 py-6">

                            {user ? (
                                <>
                                    <span className="text-gray-300 text-lg">
                                        {user.user_metadata?.full_name?.split(" ")[0]}
                                    </span>

                                    <Button
                                        onClick={handleLogout}
                                        className="bg-blue-500 hover:bg-blue-600 w-40"
                                    >
                                        Logout
                                    </Button>
                                </>
                            ) : (
                                <Link href="/auth">
                                    <Button className="bg-blue-500 hover:bg-blue-600 w-40">
                                        Login
                                    </Button>
                                </Link>
                            )}

                        </div>

                    </div>

                )}

            </nav>
        </div>
    )
}

export default Navbar