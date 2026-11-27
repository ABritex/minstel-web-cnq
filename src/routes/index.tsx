import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { Clock3, ExternalLink, Home, Library, LogOut, Music2, Search } from 'lucide-react'
import type { Song } from '@/data/types'
import { getCurrentUser } from '@/lib/auth'
import { getSongs } from '@/data/songs'

export const Route = createFileRoute('/')({ component: App })

const YT_THUMB = (id: string) => `https://img.youtube.com/vi/${id}/mqdefault.jpg`
const SONG_GRID_COLS =
    'grid grid-cols-[32px_minmax(0,1.8fr)_minmax(0,1fr)_120px_44px] md:grid-cols-[40px_minmax(0,2fr)_minmax(0,1fr)_140px_56px] items-center gap-3 px-3 md:px-4'

function extractDomain(url: string) {
    try {
        return new URL(url).hostname.replace('www.', '')
    } catch {
        return url
    }
}

function displayTitle(song: Song) {
    return song.title || song.url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

function SongRow({ song, index }: { song: Song; index: number }) {
    const title = displayTitle(song)
    return (
        <a
            href={song.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`group ${SONG_GRID_COLS} py-2 rounded-md hover:bg-white/[0.07] transition-colors`}
        >
            <div className="text-sm text-[#b3b3b3] tabular-nums text-center group-hover:text-white">{index + 1}</div>
            <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                    {song.videoId ? (
                        <img src={YT_THUMB(song.videoId)} alt="" className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                        <Music2 className="h-4 w-4 text-[#b3b3b3]" />
                    )}
                </div>
                <div className="min-w-0">
                    <p className="text-[15px] font-medium text-white truncate group-hover:underline decoration-white/40 underline-offset-2">{title}</p>
                    <p className="text-sm text-[#b3b3b3] truncate">{extractDomain(song.url)}</p>
                </div>
            </div>
            <div className="min-w-0 flex items-center gap-2 text-sm text-[#b3b3b3]">
                {song.user?.avatar ? (
                    <img
                        src={`https://cdn.discordapp.com/avatars/${song.user.id}/${song.user.avatar}.png`}
                        alt=""
                        className="h-6 w-6 rounded-full shrink-0"
                        loading="lazy"
                    />
                ) : (
                    <div className="h-6 w-6 rounded-full bg-[#3a3a3a] shrink-0" />
                )}
                <span className="truncate">{song.user?.username || 'Unknown'}</span>
            </div>
            <div className="text-sm text-[#b3b3b3] truncate capitalize">{song.platform || 'link'}</div>
            <div className="flex justify-end text-[#b3b3b3] group-hover:text-white">
                <ExternalLink className="h-4 w-4" />
            </div>
        </a>
    )
}

function App() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [filter, setFilter] = useState('')

    const { data: user, isLoading: userLoading } = useQuery({
        queryKey: ['currentUser'],
        queryFn: getCurrentUser,
        retry: false,
    })

    const {
        data: songsData = [],
        isLoading: songsLoading,
        error: songsError,
        refetch: refetchSongs,
    } = useQuery<Array<Song>>({
        queryKey: ['songs'],
        queryFn: getSongs,
        refetchInterval: 60_000,
        staleTime: 30_000,
    })

    useEffect(() => {
        if (!userLoading && !user) {
            navigate({ to: '/login' })
        }
    }, [user, userLoading, navigate])

    const filteredSongs = useMemo(() => {
        const q = filter.trim().toLowerCase()
        if (!q) return songsData
        return songsData.filter((song) => {
            const haystack = [displayTitle(song), song.platform || '', song.user?.username || '', extractDomain(song.url)]
                .join(' ')
                .toLowerCase()
            return haystack.includes(q)
        })
    }, [filter, songsData])

    if (userLoading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="text-[#b3b3b3] text-sm">Loading...</div>
            </div>
        )
    }

    const handleLogout = () => {
        fetch('/api/auth/logout', { method: 'POST' }).then(() => {
            queryClient.invalidateQueries({ queryKey: ['currentUser'] })
            navigate({ to: '/login' })
        })
    }

    return (
        <div className="h-screen bg-black text-white p-2 flex gap-2 overflow-hidden">
            <aside className="hidden md:flex w-[280px] shrink-0 flex-col gap-2">
                <div className="bg-[#121212] rounded-lg px-6 py-5">
                    <div className="flex items-center gap-3">
                        <img src="/minstrel-logo.png" alt="Minstrel logo" className="h-9 w-9 object-contain" />
                        <div>
                            <p className="font-bold text-lg leading-none">Minstrel</p>
                            <p className="text-xs text-[#b3b3b3] mt-1">Discord song library</p>
                        </div>
                    </div>
                </div>
                <div className="bg-[#121212] rounded-lg p-3 space-y-1">
                    <button className="w-full flex items-center gap-4 px-3 py-3 rounded-md text-white bg-[#1a1a1a] font-semibold">
                        <Home className="h-5 w-5" />
                        Home
                    </button>
                    <div className="w-full flex items-center gap-4 px-3 py-3 rounded-md text-[#b3b3b3]">
                        <Library className="h-5 w-5" />
                        Shared Songs
                    </div>
                </div>
                <div className="bg-[#121212] rounded-lg p-4 flex-1 flex flex-col justify-between min-h-0">
                    <div>
                        <p className="text-sm font-semibold text-white mb-2">Your server collection</p>
                        <p className="text-sm text-[#b3b3b3] leading-relaxed">
                            Songs shared in Discord show up here automatically. Click any track to open it on its platform.
                        </p>
                    </div>
                    {user && (
                        <div className="border-t border-[#2a2a2a] pt-4 mt-4">
                            <div className="flex items-center gap-3 mb-3 min-w-0">
                                {user.avatar ? (
                                    <img
                                        src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`}
                                        alt=""
                                        className="h-8 w-8 rounded-full"
                                    />
                                ) : (
                                    <div className="h-8 w-8 rounded-full bg-[#282828]" />
                                )}
                                <div className="min-w-0">
                                    <p className="text-sm font-medium truncate">{user.username}</p>
                                    <p className="text-xs text-[#b3b3b3]">Signed in</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 text-sm text-[#b3b3b3] hover:text-white transition-colors"
                            >
                                <LogOut className="h-4 w-4" />
                                Log out
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            <main className="flex-1 min-w-0 bg-[#121212] rounded-lg overflow-hidden flex flex-col">
                <div className="relative px-4 md:px-6 pt-5 md:pt-6 pb-6 bg-[linear-gradient(180deg,rgba(215,90,106,0.45)_0%,rgba(18,18,18,0.65)_45%,#121212_100%)]">
                    <div className="md:hidden flex items-center justify-between mb-5">
                        <div className="flex items-center gap-2">
                            <img src="/minstrel-logo.png" alt="Minstrel logo" className="h-8 w-8 object-contain" />
                            <span className="font-bold">Minstrel</span>
                        </div>
                        {user && (
                            <button onClick={handleLogout} className="text-xs text-[#b3b3b3] hover:text-white">
                                Log out
                            </button>
                        )}
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end gap-5">
                        <div className="h-28 w-28 md:h-52 md:w-52 rounded-md bg-[linear-gradient(135deg,#D75A6A_0%,#5C1F2E_100%)] shadow-2xl shadow-black/40 flex items-center justify-center shrink-0">
                            <Music2 className="h-12 w-12 md:h-20 md:w-20 text-white/95" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/90 mb-2">Playlist</p>
                            <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight leading-[0.95] mb-4">Discord Drops</h1>
                            <p className="text-sm md:text-base text-white/80 mb-3 max-w-2xl">
                                Every song shared in your server, collected in one place.
                            </p>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/90">
                                <span className="font-semibold">Minstrel</span>
                                <span className="text-white/60">•</span>
                                <span>{songsData.length} songs</span>
                                {user && (
                                    <>
                                        <span className="text-white/60">•</span>
                                        <span className="text-white/75">Signed in as {user.username}</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-4 md:px-6 py-4 border-b border-white/5">
                    <div className="relative max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#b3b3b3]" />
                        <input
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            placeholder="Search songs, users, or platforms"
                            aria-label="Search songs"
                            className="w-full bg-[#242424] hover:bg-[#2a2a2a] focus:bg-[#333] border border-transparent focus:border-[#535353] rounded-full py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-[#b3b3b3] outline-none transition-colors"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-auto px-2 md:px-4 pb-6">
                    <div className={`${SONG_GRID_COLS} py-2 border-b border-white/10 text-xs uppercase tracking-[0.12em] text-[#b3b3b3] sticky top-0 bg-[#121212] z-10`}>
                        <div className="text-center">#</div>
                        <div>Title</div>
                        <div>Shared by</div>
                        <div>Platform</div>
                        <div className="flex justify-end"><Clock3 className="h-4 w-4" /></div>
                    </div>

                    {songsError ? (
                        <div className="flex flex-col items-center justify-center py-20 text-[#b3b3b3]">
                            <p className="text-sm mb-3 text-white">Couldn't load songs</p>
                            <button onClick={() => refetchSongs()} className="text-sm font-semibold bg-white text-black px-4 py-2 rounded-full hover:scale-[1.03] transition-transform">
                                Try again
                            </button>
                        </div>
                    ) : songsLoading ? (
                        <div className="py-2">
                            {Array.from({ length: 10 }).map((_, i) => (
                                <div key={i} className={`${SONG_GRID_COLS} py-2 animate-pulse`}>
                                    <div className="h-3 w-3 bg-[#2a2a2a] rounded mx-auto" />
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="h-10 w-10 bg-[#2a2a2a] rounded" />
                                        <div className="space-y-2 flex-1">
                                            <div className="h-3 bg-[#2a2a2a] rounded w-2/3" />
                                            <div className="h-2.5 bg-[#242424] rounded w-1/3" />
                                        </div>
                                    </div>
                                    <div className="h-3 bg-[#2a2a2a] rounded w-24" />
                                    <div className="h-3 bg-[#2a2a2a] rounded w-16" />
                                    <div />
                                </div>
                            ))}
                        </div>
                    ) : filteredSongs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-[#b3b3b3]">
                            <Music2 className="h-10 w-10 mb-3" />
                            <p className="text-white font-semibold mb-1">{filter ? 'No matches found' : 'No songs yet'}</p>
                            <p className="text-sm">{filter ? 'Try a different search.' : 'Songs shared in your Discord server will appear here.'}</p>
                        </div>
                    ) : (
                        <div className="py-2">
                            {filteredSongs.map((song, index) => (
                                <SongRow key={song.id} song={song} index={index} />
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}
