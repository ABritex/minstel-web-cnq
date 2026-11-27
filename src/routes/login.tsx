import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Disc3, LibraryBig, Radio } from 'lucide-react'
import { getCurrentUser } from '@/lib/auth'
import Ferrofluid from '@/components/FerroFluid'

export const Route = createFileRoute('/login')({ component: Login })

function Login() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [error, setError] = useState<string | null>(null)

    const { data: user, isLoading } = useQuery({
        queryKey: ['currentUser'],
        queryFn: getCurrentUser,
        retry: false,
    })

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        if (params.has('verified')) {
            queryClient.invalidateQueries({ queryKey: ['currentUser'] })
            window.history.replaceState({}, document.title, window.location.pathname)
        }
        const err = params.get('error')
        if (err) {
            setError(
                err === 'not_in_guild'
                    ? 'You are not in the required Discord server.'
                    : err === 'server_error'
                        ? 'Authentication failed. Please try again.'
                        : 'Authentication failed.',
            )
            window.history.replaceState({}, document.title, window.location.pathname)
        }
    }, [queryClient])

    useEffect(() => {
        if (!isLoading && user) {
            navigate({ to: '/' })
        }
    }, [user, isLoading, navigate])

    const handleLogin = () => {
        window.location.href = '/api/auth/discord'
    }

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center bg-black text-[#b3b3b3]">Loading...</div>
    }

    return (
        <div className="relative min-h-screen overflow-hidden bg-black text-white">
            <div className="absolute inset-0 opacity-70">
                <Ferrofluid
                    colors={['#D75A6A', '#5C1F2E', '#F2C4CB']}
                    speed={0.22}
                    scale={1.7}
                    fluidity={0.16}
                    rimWidth={0.14}
                    sharpness={2.8}
                    shimmer={0.9}
                    glow={2.2}
                    opacity={0.55}
                />
            </div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(215,90,106,0.22),transparent_45%),linear-gradient(180deg,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.72)_55%,#000_100%)]" />

            <header className="relative z-10 px-6 md:px-10 py-6 flex items-center gap-3">
                <img src="/minstrel-logo.png" alt="Minstrel logo" className="h-10 w-10 object-contain" />
                <span className="text-2xl font-bold tracking-tight">Minstrel</span>
            </header>

            <main className="relative z-10 min-h-[calc(100vh-88px)] flex items-center justify-center px-4 pb-10">
                <div className="w-full max-w-md bg-[#121212]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl shadow-black/50 p-8 md:p-10">
                    <div className="text-center mb-8">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D75A6A] mb-3">Discord Music Library</p>
                        <h1 className="text-4xl font-extrabold tracking-tight mb-3">Log in to Minstrel</h1>
                        <p className="text-[#b3b3b3] text-sm leading-relaxed">
                            Every song shared in your Discord server, collected into one Spotify-inspired library.
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-8">
                        <div className="rounded-lg bg-[#181818] border border-white/5 p-3 text-center">
                            <LibraryBig className="h-5 w-5 text-[#D75A6A] mx-auto mb-2" />
                            <p className="text-[11px] text-[#b3b3b3]">Auto-saved</p>
                        </div>
                        <div className="rounded-lg bg-[#181818] border border-white/5 p-3 text-center">
                            <Disc3 className="h-5 w-5 text-[#D75A6A] mx-auto mb-2" />
                            <p className="text-[11px] text-[#b3b3b3]">Any platform</p>
                        </div>
                        <div className="rounded-lg bg-[#181818] border border-white/5 p-3 text-center">
                            <Radio className="h-5 w-5 text-[#D75A6A] mx-auto mb-2" />
                            <p className="text-[11px] text-[#b3b3b3]">Shared drops</p>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-5 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                            {error}
                        </div>
                    )}

                    <button
                        onClick={handleLogin}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#D75A6A] hover:bg-[#E46B7A] text-white font-bold py-3.5 px-6 transition-transform hover:scale-[1.02] active:scale-[0.99]"
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>
                        Continue with Discord
                    </button>

                    <p className="text-[11px] text-[#8a8a8a] text-center leading-relaxed mt-6">
                        Minstrel uses Discord login to confirm you’re in the required server.
                    </p>
                </div>
            </main>
        </div>
    )
}
