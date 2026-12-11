import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  BadgeCheck,
  Bell,
  Bookmark,
  CalendarDays,
  Check,
  CheckCircle2,
  Coins,
  MessageCircle,
  MoreHorizontal,
  Pin,
  Repeat2,
  Search,
  Share2,
  ThumbsUp,
  TrendingUp,
  UserPlus,
  X,
} from "lucide-react";
import { useProfilePhoto } from "@/hooks/useProfilePhoto";

const tabs = ["For You", "Following", "Recent", "News"] as const;
type Tab = typeof tabs[number];

type FeedPost = {
  id: string;
  author: string;
  role: string;
  influence: string;
  title: string;
  time: string;
  sentiment: "Bullish" | "Bearish";
  body: string;
  tags: string[];
  photo?: string;
  symbols?: { label: string; value: string; tone: "gold" | "green" | "red" }[];
  media?: string;
  official?: boolean;
  metric?: { label: string; value: string; detail: string };
  likes: number;
  comments: number;
  reposts: number;
};

const seedPosts: FeedPost[] = [
  {
    id: "okbond-phase-ii",
    author: "Orax Bond",
    role: "Official · OKBOND Network",
    influence: "Institutional RWA desk",
    title: "Orax Bond Phase II vault is now live",
    time: "2h ago",
    sentiment: "Bullish",
    body: "Orax Bond (OKBOND) Staking Vault Phase II is now live with boosted APY rewards. Review the published vault terms, verified deed information, and settlement disclosures before participating.",
    tags: ["#OKBOND", "#RWAVaults", "#OraxBond"],
    photo: "/orakzai-bond-logo.png",
    symbols: [{ label: "OKBOND", value: "10.50% APY", tone: "gold" }, { label: "RWA", value: "Verified", tone: "green" }],
    media: "/orakzai-bond-logo.png",
    official: true,
    metric: { label: "Phase II Vault", value: "10.50% APY", detail: "Review verified terms before participating" },
    likes: 428,
    comments: 64,
    reposts: 91,
  },
  {
    id: "faisal-rwa",
    author: "Faisal Orax",
    role: "Founder · Orax Group",
    influence: "142.70 influence score",
    title: "Building the infrastructure behind responsible RWA markets",
    time: "4h ago",
    sentiment: "Bullish",
    body: "RWA markets need infrastructure before they need noise: transparent property records, disciplined settlement, and useful liquidity. That is the standard we are building across Orax and Orax Bond.",
    tags: ["#RealWorldAssets", "#PropertyTokenization", "#Pakistan"],
    photo: "/avatar-faisal-round.png",
    symbols: [{ label: "RWA DESK", value: "Research update", tone: "green" }],
    metric: { label: "Orax RWA Desk", value: "Market insight", detail: "Real estate and land-bond research" },
    likes: 242,
    comments: 38,
    reposts: 52,
  },
  {
    id: "bond-holder",
    author: "Bond Holder PK",
    role: "Verified bond holder",
    influence: "Community contributor",
    title: "What serious bond communities should verify first",
    time: "Yesterday",
    sentiment: "Bullish",
    body: "The strongest RWA conversations start with verified documentation, transparent cash-flow reporting, and clear settlement terms. Looking forward to the next OKBOND disclosure.",
    tags: ["#BondCommunity", "#DueDiligence"],
    photo: "/avatar-faisal.png",
    symbols: [{ label: "OKBOND", value: "Community", tone: "gold" }],
    likes: 118,
    comments: 21,
    reposts: 14,
  },
  {
    id: "market-desk",
    author: "Orax Research",
    role: "Market & risk desk",
    influence: "Risk intelligence",
    title: "Volatility is elevated — protect the downside",
    time: "Yesterday",
    sentiment: "Bearish",
    body: "Volatility remains elevated across major assets. Keep position sizing disciplined and separate short-term market views from long-duration property-backed allocations.",
    tags: ["#MarketStructure", "#RiskManagement", "#News"],
    photo: "/logo-official.png",
    symbols: [{ label: "MARKET PULSE", value: "Risk controlled", tone: "red" }],
    official: true,
    likes: 86,
    comments: 17,
    reposts: 9,
  },
];

const rooms = [
  {
    title: "Property Lounge",
    topic: "PROPERTY · LIVE DISCUSSION",
    members: ["Faisal", "Sana", "Hamza", "Ayesha"],
    count: 12,
  },
  {
    title: "Talking VC",
    topic: "FOUNDERS · INVESTORS",
    members: ["Orax", "Raza", "Zara", "Ali"],
    count: 7,
  },
  {
    title: "RWA Builders",
    topic: "TOKENIZATION · RESEARCH",
    members: ["Faisal", "Noor", "Hadi", "Mina"],
    count: 18,
  },
];

const suggestedPeople = [
  { name: "Sana Malik", role: "Property analyst", tone: "from-teal-400 to-cyan-700" },
  { name: "Hamza Khan", role: "RWA community member", tone: "from-violet-400 to-indigo-700" },
  { name: "Ayesha Noor", role: "Real-estate investor", tone: "from-amber-300 to-orange-700" },
];

function initials(name: string) {
  return name.split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase();
}

function Avatar({
  name,
  photo,
  size = "h-11 w-11",
}: {
  name: string;
  photo?: string | null;
  size?: string;
}) {
  return (
    <div className={`${size} shrink-0 overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-[#24585a] to-[#121a22]`}>
      {photo ? (
        <img src={photo} alt={`${name} profile`} className="h-full w-full object-cover" />
      ) : (
        <span className="grid h-full w-full place-items-center text-xs font-bold text-[#70f0dc]">{initials(name)}</span>
      )}
    </div>
  );
}

function InsightCard({ metric }: { metric: NonNullable<FeedPost["metric"]> }) {
  return (
    <div className="mt-3 rounded-xl border border-[#2b3440] bg-[#101316] px-3 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#8995a8]">{metric.label}</p>
          <p className="mt-1 text-lg font-bold tracking-tight text-white">{metric.value}</p>
          <p className="mt-1 text-[10px] text-[#52d8c4]">{metric.detail}</p>
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#48e4d0]/10 text-[#48e4d0]"><TrendingUp size={18} /></div>
      </div>
      <div className="mt-3 flex h-8 items-end gap-1 opacity-80" aria-hidden="true">
        {[12, 18, 14, 22, 17, 27, 21, 31, 25, 35, 29, 39].map((height, index) => (
          <span key={index} className="flex-1 rounded-t-sm bg-[#48e4d0]" style={{ height: `${height}px` }} />
        ))}
      </div>
    </div>
  );
}

function RoomAvatar({ name, index }: { name: string; index: number }) {
  const colors = ["from-teal-300 to-emerald-700", "from-blue-300 to-indigo-700", "from-rose-300 to-fuchsia-700", "from-amber-200 to-orange-700"];
  const photo = index === 0 && name === "Faisal" ? "/avatar-faisal-round.png" : undefined;
  return (
    <div className="flex w-12 shrink-0 flex-col items-center gap-1.5">
      <Avatar name={name} photo={photo} size="h-10 w-10" />
      <span className="max-w-12 truncate text-[10px] font-medium text-[#c5c9cf]">{name}</span>
      {!photo && index === 0 && <span className={`-mt-2 rounded px-1 text-[8px] font-black leading-3 text-black bg-gradient-to-r ${colors[index]}`}>PRO</span>}
    </div>
  );
}

export default function Community() {
  const profilePhoto = useProfilePhoto();
  const [, nav] = useLocation();
  const [tab, setTab] = useState<Tab>("For You");
  const [query, setQuery] = useState("");
  const [composer, setComposer] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [posts, setPosts] = useState(seedPosts);
  const [liked, setLiked] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [followed, setFollowed] = useState<string[]>([]);
  const [expandedPosts, setExpandedPosts] = useState<string[]>([]);
  const [commenting, setCommenting] = useState<string[]>([]);
  const [commentDraft, setCommentDraft] = useState<Record<string, string>>({});
  const [inlineStatus, setInlineStatus] = useState("");
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [openMenuFor, setOpenMenuFor] = useState<string | null>(null);
  const [followedPeople, setFollowedPeople] = useState<string[]>([]);

  const filtered = useMemo(() => posts.filter((post) => {
    const searchMatch = !query.trim() || `${post.author} ${post.title} ${post.body} ${post.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase());
    const tabMatch = tab === "For You"
      || (tab === "Following" && followed.includes(post.author))
      || (tab === "Recent" && post.time !== "Yesterday")
      || (tab === "News" && (post.official || post.id === "market-desk" || post.tags.some(tag => /news/i.test(tag))));
    return searchMatch && tabMatch;
  }), [followed, posts, query, tab]);

  const toggle = (items: string[], setter: (value: string[]) => void, id: string) => {
    setter(items.includes(id) ? items.filter(item => item !== id) : [...items, id]);
  };

  const publish = () => {
    if (!composer.trim()) {
      setComposerOpen(true);
      setInlineStatus("Write a market insight before publishing.");
      return;
    }
    setPosts(current => [{
      id: `user-${Date.now()}`,
      author: "You",
      role: "Orax community member",
      influence: "Community contributor",
      title: "A new market idea",
      time: "Just now",
      sentiment: "Bullish",
      body: composer.trim(),
      tags: ["#OraxHub"],
      photo: profilePhoto || "/avatar-faisal-round.png",
      likes: 0,
      comments: 0,
      reposts: 0,
    }, ...current]);
    setComposer("");
    setComposerOpen(false);
    setInlineStatus("Your post is now on the Hub feed.");
    setTab("For You");
  };

  const copyPostLink = (id: string) => {
    navigator.clipboard?.writeText(`${window.location.origin}/hub#${id}`);
    setInlineStatus("Post link copied.");
    setOpenMenuFor(null);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050505] pb-28 font-sans antialiased text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-black/95 text-white backdrop-blur-xl">
        <div className="relative mx-auto flex h-[66px] w-full max-w-3xl items-center gap-2.5 px-3 sm:px-4">
          <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-white/[0.06] bg-[#262626] px-3.5 focus-within:border-[#43e6d0]/60">
            <Search size={19} className="shrink-0 text-[#a5a9ae]" />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search Hub" aria-label="Search Hub" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#a5a9ae]" />
            {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="text-gray-400 hover:text-white"><X size={15} /></button>}
          </label>
          <button type="button" aria-label="Find people" title="Find people" onClick={() => { setPeopleOpen(value => !value); setCalendarOpen(false); }} className={`grid h-10 w-9 shrink-0 place-items-center rounded-xl transition-colors ${peopleOpen ? "bg-[#43e6d0]/10 text-[#43e6d0]" : "text-[#43e6d0] hover:bg-white/5"}`}><UserPlus size={22} strokeWidth={2.2} /></button>
          <button type="button" aria-label="Community calendar" title="Community calendar" onClick={() => { setCalendarOpen(value => !value); setPeopleOpen(false); }} className={`grid h-10 w-9 shrink-0 place-items-center rounded-xl transition-colors ${calendarOpen ? "bg-[#43e6d0]/10 text-[#43e6d0]" : "text-[#43e6d0] hover:bg-white/5"}`}><CalendarDays size={22} strokeWidth={2.1} /></button>
          <button type="button" aria-label="Hub notifications" title="Hub notifications" onClick={() => nav("/notifications")} className="relative grid h-10 w-9 shrink-0 place-items-center rounded-xl text-[#43e6d0] transition-colors hover:bg-white/5"><Bell size={22} strokeWidth={2.1} /><span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#43e6d0]" /></button>
          <button type="button" aria-label="Open profile" title="Profile" onClick={() => nav("/profile-center")} className="ml-0.5 h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-[#43e6d0]/60 bg-[#202629]">
            <img src={profilePhoto || "/avatar-faisal-round.png"} alt="Your profile" className="h-full w-full object-cover" />
          </button>

          {peopleOpen && (
            <div className="absolute right-14 top-[58px] z-[70] w-[min(330px,calc(100vw-24px))] rounded-2xl border border-[#2c4240] bg-[#151819] p-4 shadow-2xl shadow-black/70">
              <div className="mb-3 flex items-center justify-between"><div><p className="text-sm font-bold">People to follow</p><p className="mt-0.5 text-[10px] text-gray-400">Meet the Orax community</p></div><button type="button" aria-label="Close suggestions" onClick={() => setPeopleOpen(false)} className="rounded-lg p-1 text-gray-400 hover:bg-white/5"><X size={16} /></button></div>
              <div className="space-y-2">
                {suggestedPeople.map(person => {
                  const isFollowed = followedPeople.includes(person.name);
                  return <div key={person.name} className="flex items-center gap-2.5 rounded-xl bg-white/[0.035] p-2.5"><div className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br ${person.tone} text-[10px] font-bold text-white`}>{initials(person.name)}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{person.name}</p><p className="truncate text-[10px] text-gray-400">{person.role}</p></div><button type="button" onClick={() => toggle(followedPeople, setFollowedPeople, person.name)} className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${isFollowed ? "bg-[#43e6d0]/10 text-[#43e6d0]" : "bg-[#43e6d0] text-black"}`}>{isFollowed ? "Following" : "Follow"}</button></div>;
                })}
              </div>
            </div>
          )}

          {calendarOpen && (
            <div className="absolute right-12 top-[58px] z-[70] w-[min(300px,calc(100vw-24px))] rounded-2xl border border-[#2c4240] bg-[#151819] p-4 shadow-2xl shadow-black/70">
              <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold">Community calendar</p><p className="mt-1 text-[11px] leading-relaxed text-gray-400">There are no community events scheduled right now.</p></div><button type="button" aria-label="Close calendar" onClick={() => setCalendarOpen(false)} className="rounded-lg p-1 text-gray-400 hover:bg-white/5"><X size={16} /></button></div>
              <button type="button" onClick={() => { setComposerOpen(true); setCalendarOpen(false); document.getElementById("hub-composer")?.scrollIntoView({ behavior: "smooth", block: "center" }); }} className="mt-3 w-full rounded-xl border border-[#43e6d0]/25 bg-[#43e6d0]/10 px-3 py-2 text-xs font-semibold text-[#43e6d0]">Start a community post</button>
            </div>
          )}
        </div>
      </header>

      <nav aria-label="Hub feed categories" className="sticky top-[66px] z-40 border-b border-white/10 bg-black">
        <div className="mx-auto flex max-w-3xl items-stretch justify-between overflow-x-auto px-2 sm:px-4">
          {tabs.map(item => (
            <button key={item} type="button" onClick={() => setTab(item)} aria-pressed={tab === item} className={`relative min-w-[82px] flex-1 whitespace-nowrap px-3 py-4 text-[13px] font-bold transition-colors sm:min-w-[110px] ${tab === item ? "text-white" : "text-[#85888d] hover:text-gray-200"}`}>
              {item}
              {tab === item && <span className="absolute bottom-0 left-0 right-0 h-[4px] rounded-t-full bg-[#43e6d0] shadow-[0_0_12px_rgba(67,230,208,0.45)]" />}
            </button>
          ))}
        </div>
      </nav>

      <main className="mx-auto w-full max-w-3xl px-3 sm:px-4" style={{ paddingBottom: "calc(176px + env(safe-area-inset-bottom))" }}>
        <section aria-label="Community rooms" className="pt-5">
          <div className="mb-3 flex items-center justify-between px-1"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#43e6d0]">Orax community</p><h1 className="mt-1 text-base font-bold">Live rooms & circles</h1></div><span className="rounded-full border border-white/10 px-2.5 py-1 text-[9px] font-semibold text-gray-400">{rooms.length} ROOMS</span></div>
          <div className="scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch", touchAction: "pan-x" }}>
            {rooms.map((room, roomIndex) => (
              <article key={room.title} className="min-w-[294px] snap-start rounded-[20px] border border-[#43e6d0]/80 bg-[#101313] p-3.5 shadow-[0_0_16px_rgba(67,230,208,0.08)] sm:min-w-[320px]">
                <div className="mb-4 flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#43e6d0] shadow-[0_0_8px_#43e6d0]" /><span className="text-[9px] font-bold tracking-[0.12em] text-[#43e6d0]">{room.topic}</span></div><h2 className="mt-1.5 text-lg font-extrabold tracking-tight">{room.title}</h2></div><button type="button" aria-label={`More options for ${room.title}`} onClick={() => setInlineStatus(`${room.title}: conversations are coming to your Hub.`)} className="rounded-lg p-1 text-[#43e6d0] hover:bg-white/5"><MoreHorizontal size={20} /></button></div>
                <div className="flex items-center gap-3.5">
                  {room.members.map((member, index) => <RoomAvatar key={`${room.title}-${member}`} name={member} index={index} />)}
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#43e6d0] text-sm font-bold text-[#43e6d0]">+{room.count}</div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="hub-composer" className="my-4 rounded-2xl border border-white/[0.07] bg-[#151719] p-3.5">
          <div className="flex items-center gap-3"><Avatar name="Faisal Orax" photo={profilePhoto || "/avatar-faisal-round.png"} size="h-9 w-9" />
            {composerOpen ? <textarea autoFocus value={composer} onChange={event => setComposer(event.target.value)} rows={2} placeholder="Share a market insight, property update, or RWA idea..." className="min-w-0 flex-1 resize-none bg-transparent text-sm text-white outline-none placeholder:text-gray-500" /> : <button type="button" onClick={() => setComposerOpen(true)} className="min-w-0 flex-1 text-left text-sm text-gray-400">Share a market insight or property update...</button>}
            <button type="button" onClick={publish} className="shrink-0 rounded-xl bg-[#43e6d0] px-4 py-2 text-xs font-extrabold text-black transition-colors hover:bg-[#72f2e0]">Post</button>
          </div>
          {composerOpen && <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-2.5"><span className="text-[10px] text-gray-500">Keep posts useful, respectful, and transparent.</span><button type="button" onClick={() => { setComposerOpen(false); setComposer(""); }} className="text-[10px] font-semibold text-gray-400 hover:text-white">Cancel</button></div>}
        </section>

        <div className="mb-3 flex items-center justify-between px-1"><div><h2 className="text-sm font-bold">{tab === "For You" ? "Your community feed" : tab === "Following" ? "People you follow" : tab === "Recent" ? "Recent posts" : "Community news"}</h2><p className="mt-0.5 text-[10px] text-gray-500">Property, markets, and real-world assets</p></div><span className="text-[10px] text-gray-500">{filtered.length} posts</span></div>

        <section aria-label={`${tab} posts`} className="flex flex-col gap-3.5 pb-8">
          {filtered.map(post => {
            const isLiked = liked.includes(post.id);
            const isSaved = saved.includes(post.id);
            const isFollowed = followed.includes(post.author);
            const isExpanded = expandedPosts.includes(post.id);
            const isCommenting = commenting.includes(post.id);
            return (
              <article id={post.id} key={post.id} onClick={() => setExpandedPosts(current => current.includes(post.id) ? current.filter(id => id !== post.id) : [...current, post.id])} className="min-w-0 cursor-pointer space-y-3 overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#191a1b] p-4 shadow-[0_8px_28px_rgba(0,0,0,0.18)] transition-colors active:bg-[#202223] sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="relative shrink-0"><Avatar name={post.author} photo={post.photo} size="h-12 w-12" /><span className="absolute -bottom-1 left-1 rounded-[4px] border border-black bg-gradient-to-r from-blue-500 to-cyan-300 px-1 text-[8px] font-black leading-[13px] text-black">PRO</span></div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex min-w-0 items-center gap-1.5"><span className="truncate text-[15px] font-extrabold tracking-tight text-white">{post.author}</span>{post.official && <BadgeCheck size={15} className="shrink-0 text-[#43e6d0]" />}<span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold ${post.sentiment === "Bullish" ? "bg-emerald-400/10 text-emerald-400" : "bg-rose-400/10 text-rose-400"}`}>{post.sentiment}</span></div>
                    <p className="mt-0.5 truncate text-[12px] text-gray-300">{post.role}</p>
                    <p className="mt-0.5 text-[10px] text-gray-500">{post.time} · {post.influence}</p>
                  </div>
                  <div className="relative shrink-0">
                    <button type="button" aria-label="Post options" onClick={event => { event.stopPropagation(); setOpenMenuFor(current => current === post.id ? null : post.id); }} className="rounded-lg p-1 text-[#43e6d0] hover:bg-white/5"><MoreHorizontal size={20} /></button>
                    {openMenuFor === post.id && <div className="absolute right-0 top-8 z-20 w-40 overflow-hidden rounded-xl border border-white/10 bg-[#242729] p-1 shadow-xl"><button type="button" onClick={event => { event.stopPropagation(); toggle(saved, setSaved, post.id); setOpenMenuFor(null); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-gray-200 hover:bg-white/5"><Bookmark size={13} />{isSaved ? "Remove saved post" : "Save post"}</button><button type="button" onClick={event => { event.stopPropagation(); copyPostLink(post.id); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-gray-200 hover:bg-white/5"><Share2 size={13} />Copy post link</button></div>}
                  </div>
                </div>
                {post.official && <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#43e6d0]/10 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#43e6d0]"><Pin size={11} /> Official announcement</div>}
                <h3 className="text-[15px] font-bold leading-snug text-white sm:text-base">{post.title}</h3>
                <p className="text-[14px] leading-[1.65] text-[#d1d3d5]">{isExpanded ? post.body : `${post.body.slice(0, 220)}${post.body.length > 220 ? "..." : ""}`}{!isExpanded && post.body.length > 220 && <span className="font-semibold text-[#43e6d0]"> Read all</span>}</p>
                {post.symbols && <div className="flex flex-wrap gap-2">{post.symbols.map(symbol => <span key={symbol.label} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${symbol.tone === "green" ? "bg-emerald-400/10 text-emerald-400" : symbol.tone === "red" ? "bg-rose-400/10 text-rose-400" : "bg-[#43e6d0]/10 text-[#55e4d0]"}`}><span>{symbol.label}</span><span className="opacity-80">{symbol.value}</span></span>)}</div>}
                {post.media && <div className="max-w-full overflow-hidden rounded-xl border border-white/[0.07] bg-[#0e1011]"><img src={post.media} alt={`${post.author} post media`} className={`block h-44 w-full max-w-full ${post.official ? "object-contain p-6" : "object-cover"}`} /></div>}
                {!post.media && post.metric && <InsightCard metric={post.metric} />}
                <div className="flex flex-wrap gap-x-2.5 gap-y-1">{post.tags.map(tag => <span key={tag} className="text-[11px] font-semibold text-[#43e6d0]">{tag}</span>)}</div>
                {isExpanded && <div className="rounded-xl border border-white/[0.07] bg-black/30 p-3 text-[11px] leading-relaxed text-gray-400"><span className="font-bold text-[#43e6d0]">Market context</span><p className="mt-1">Review official documents, settlement information, and risk disclosures before making an investment decision.</p></div>}
                <div className="grid grid-cols-4 gap-1 border-t border-white/[0.08] pt-3 text-xs text-gray-300">
                  <button type="button" onClick={event => { event.stopPropagation(); toggle(liked, setLiked, post.id); }} className={`flex min-w-0 items-center justify-center gap-1.5 rounded-lg py-1.5 hover:bg-white/[0.04] hover:text-[#43e6d0] ${isLiked ? "text-[#43e6d0]" : ""}`} aria-label="Like post"><ThumbsUp size={17} />{post.likes + (isLiked ? 1 : 0)}</button>
                  <button type="button" onClick={event => { event.stopPropagation(); toggle(commenting, setCommenting, post.id); }} className={`flex min-w-0 items-center justify-center gap-1.5 rounded-lg py-1.5 hover:bg-white/[0.04] hover:text-[#43e6d0] ${isCommenting ? "text-[#43e6d0]" : ""}`} aria-label="Comment on post"><MessageCircle size={17} />{post.comments}</button>
                  <button type="button" onClick={event => { event.stopPropagation(); setInlineStatus("Token tipping is not enabled for this post yet."); }} className="flex min-w-0 items-center justify-center gap-1.5 rounded-lg py-1.5 hover:bg-white/[0.04] hover:text-amber-300" aria-label="Send a token tip"><Coins size={17} className="text-amber-300" /><span className="hidden sm:inline">Tip</span></button>
                  <button type="button" onClick={event => { event.stopPropagation(); navigator.clipboard?.writeText(`${window.location.origin}/hub#${post.id}`); setInlineStatus("Post link copied."); }} className="flex min-w-0 items-center justify-center gap-1.5 rounded-lg py-1.5 hover:bg-white/[0.04] hover:text-[#43e6d0]" aria-label="Share post"><Share2 size={17} /></button>
                </div>
                {isCommenting && <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/30 p-2" onClick={event => event.stopPropagation()}><input value={commentDraft[post.id] || ""} onChange={event => setCommentDraft(current => ({ ...current, [post.id]: event.target.value }))} placeholder="Write a thoughtful reply..." className="min-w-0 flex-1 bg-transparent px-1 text-xs text-white outline-none placeholder:text-gray-500" /><button type="button" onClick={() => { setCommentDraft(current => ({ ...current, [post.id]: "" })); setCommenting(current => current.filter(id => id !== post.id)); setInlineStatus("Reply added to the conversation."); }} className="rounded-lg bg-[#43e6d0] px-3 py-1.5 text-[10px] font-bold text-black">Send</button></div>}
                <div className="flex items-center justify-between border-t border-white/[0.04] pt-2.5"><span className="text-[9px] text-gray-500">{post.reposts.toLocaleString()} community shares</span><button type="button" onClick={event => { event.stopPropagation(); toggle(followed, setFollowed, post.author); }} className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${isFollowed ? "text-[#43e6d0]" : "text-gray-400 hover:text-white"}`}>{isFollowed ? <><Check size={12} /> Following</> : "+ Follow author"}</button></div>
              </article>
            );
          })}
        </section>

        {!filtered.length && <div className="rounded-2xl border border-white/[0.07] bg-[#121414] px-6 py-14 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#43e6d0]/10 text-[#43e6d0]"><Search size={20} /></div><h3 className="mt-4 text-sm font-bold">{query ? "No matching posts" : tab === "Following" ? "Your feed starts here" : "Nothing to show yet"}</h3><p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-gray-500">{query ? "Try another name, project, or topic." : tab === "Following" ? "Follow community members to see their updates here." : "Check another Hub feed or share the first update."}</p></div>}
        {inlineStatus && <p role="status" className="mx-1 mt-2 text-center text-[11px] text-[#52d8c4]">{inlineStatus}</p>}
        <footer className="flex items-center justify-center gap-2 px-4 py-6 text-[10px] text-[#8995a8]"><CheckCircle2 size={13} className="text-[#43e6d0]" />Official Orax Bond announcements are marked and sourced from the network.</footer>
      </main>
    </div>
  );
}

export { seedPosts };
