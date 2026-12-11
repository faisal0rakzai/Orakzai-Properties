import { useMemo, useState } from "react";
import { useLocation } from "wouter";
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
  { name: "Sana Malik", role: "Property analyst", tone: "from-[#d4af37] to-[#80601b]" },
  { name: "Hamza Khan", role: "RWA community member", tone: "from-[#f0cf72] to-[#806d39]" },
  { name: "Ayesha Noor", role: "Real-estate investor", tone: "from-[#c9a84c] to-[#5f4b21]" },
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
    <div className={`${size} relative shrink-0 overflow-hidden rounded-full border border-[#C9A84C]/45 bg-gradient-to-br from-[#3a3018] to-[#11151c]`}>
      {photo && <img src={photo} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-35" />}
      <span className="relative z-10 grid h-full w-full place-items-center text-[11px] font-bold tracking-wide text-[#F0D889]">{initials(name)}</span>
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
          <p className="mt-1 text-[10px] text-[#D4AF37]">{metric.detail}</p>
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#C9A84C]/10 text-[#C9A84C]"><TrendingUp size={18} /></div>
      </div>
      <div className="mt-3 flex h-8 items-end gap-1 opacity-80" aria-hidden="true">
        {[12, 18, 14, 22, 17, 27, 21, 31, 25, 35, 29, 39].map((height, index) => (
          <span key={index} className="flex-1 rounded-t-sm bg-[#C9A84C]" style={{ height: `${height}px` }} />
        ))}
      </div>
    </div>
  );
}

function RoomAvatar({ name }: { name: string }) {
  return (
    <div className="flex w-10 shrink-0 flex-col items-center gap-1">
      <Avatar name={name} size="h-9 w-9" />
      <span className="max-w-10 truncate text-[9px] font-medium text-[#c5c9cf]">{name}</span>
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
    <div className="min-h-screen overflow-x-hidden bg-[#05080e] pb-28 font-sans antialiased text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070b11]/95 text-white backdrop-blur-xl">
        <div className="relative mx-auto flex h-16 w-full max-w-2xl items-center gap-1.5 px-3 sm:gap-2 sm:px-4">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#141920] px-3 focus-within:border-[#C9A84C]/60">
            <Search size={19} className="shrink-0 text-[#a5a9ae]" />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search Hub" aria-label="Search Hub" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#a5a9ae]" />
            {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="text-gray-400 hover:text-white"><X size={15} /></button>}
          </label>
          <button type="button" aria-label="Find people" title="Find people" onClick={() => { setPeopleOpen(value => !value); setCalendarOpen(false); }} className={`grid h-9 w-8 shrink-0 place-items-center rounded-xl transition-colors ${peopleOpen ? "bg-[#C9A84C]/10 text-[#C9A84C]" : "text-[#C9A84C] hover:bg-white/5"}`}><UserPlus size={20} strokeWidth={2.2} /></button>
          <button type="button" aria-label="Community calendar" title="Community calendar" onClick={() => { setCalendarOpen(value => !value); setPeopleOpen(false); }} className={`grid h-9 w-8 shrink-0 place-items-center rounded-xl transition-colors ${calendarOpen ? "bg-[#C9A84C]/10 text-[#C9A84C]" : "text-[#C9A84C] hover:bg-white/5"}`}><CalendarDays size={20} strokeWidth={2.1} /></button>
          <button type="button" aria-label="Hub notifications" title="Hub notifications" onClick={() => nav("/notifications")} className="relative grid h-9 w-8 shrink-0 place-items-center rounded-xl text-[#C9A84C] transition-colors hover:bg-white/5"><Bell size={20} strokeWidth={2.1} /><span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-[#C9A84C]" /></button>
          <button type="button" aria-label="Open profile" title="Profile" onClick={() => nav("/profile-center")} className="ml-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#C9A84C]/55 bg-[#202629]">
            <Avatar name="Faisal Orax" photo={profilePhoto || "/avatar-faisal-round.png"} size="h-8 w-8" />
          </button>

          {peopleOpen && (
            <div className="absolute right-14 top-[58px] z-[70] w-[min(330px,calc(100vw-24px))] rounded-2xl border border-[#C9A84C]/20 bg-[#141820] p-4 shadow-2xl shadow-black/70">
              <div className="mb-3 flex items-center justify-between"><div><p className="text-sm font-bold">People to follow</p><p className="mt-0.5 text-[10px] text-gray-400">Meet the Orax community</p></div><button type="button" aria-label="Close suggestions" onClick={() => setPeopleOpen(false)} className="rounded-lg p-1 text-gray-400 hover:bg-white/5"><X size={16} /></button></div>
              <div className="space-y-2">
                {suggestedPeople.map(person => {
                  const isFollowed = followedPeople.includes(person.name);
                  return <div key={person.name} className="flex items-center gap-2.5 rounded-xl bg-white/[0.035] p-2.5"><div className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br ${person.tone} text-[10px] font-bold text-white`}>{initials(person.name)}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{person.name}</p><p className="truncate text-[10px] text-gray-400">{person.role}</p></div><button type="button" onClick={() => toggle(followedPeople, setFollowedPeople, person.name)} className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${isFollowed ? "bg-[#C9A84C]/10 text-[#C9A84C]" : "bg-[#C9A84C] text-black"}`}>{isFollowed ? "Following" : "Follow"}</button></div>;
                })}
              </div>
            </div>
          )}

          {calendarOpen && (
            <div className="absolute right-12 top-[58px] z-[70] w-[min(300px,calc(100vw-24px))] rounded-2xl border border-[#C9A84C]/20 bg-[#141820] p-4 shadow-2xl shadow-black/70">
              <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold">Community calendar</p><p className="mt-1 text-[11px] leading-relaxed text-gray-400">There are no community events scheduled right now.</p></div><button type="button" aria-label="Close calendar" onClick={() => setCalendarOpen(false)} className="rounded-lg p-1 text-gray-400 hover:bg-white/5"><X size={16} /></button></div>
              <button type="button" onClick={() => { setComposerOpen(true); setCalendarOpen(false); document.getElementById("hub-composer")?.scrollIntoView({ behavior: "smooth", block: "center" }); }} className="mt-3 w-full rounded-xl border border-[#C9A84C]/25 bg-[#C9A84C]/10 px-3 py-2 text-xs font-semibold text-[#C9A84C]">Start a community post</button>
            </div>
          )}
        </div>
      </header>

      <nav aria-label="Hub feed categories" className="sticky top-16 z-40 border-b border-white/10 bg-[#070b11]">
        <div className="mx-auto flex max-w-2xl items-stretch justify-between overflow-x-auto px-2 sm:px-4">
          {tabs.map(item => (
            <button key={item} type="button" onClick={() => setTab(item)} aria-pressed={tab === item} className={`relative min-w-[82px] flex-1 whitespace-nowrap px-3 py-4 text-[13px] font-bold transition-colors sm:min-w-[110px] ${tab === item ? "text-white" : "text-[#85888d] hover:text-gray-200"}`}>
              {item}
              {tab === item && <span className="absolute bottom-0 left-0 right-0 h-[4px] rounded-t-full bg-[#C9A84C] shadow-[0_0_12px_rgba(201,168,76,0.28)]" />}
            </button>
          ))}
        </div>
      </nav>

      <main className="mx-auto w-full max-w-2xl px-4 sm:px-5" style={{ paddingBottom: "calc(176px + env(safe-area-inset-bottom))" }}>
        <section aria-label="Community rooms" className="pt-4">
          <div className="mb-3 flex items-center justify-between px-1"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#C9A84C]">Orakzai network</p><h1 className="mt-1 text-[15px] font-bold">Communities to explore</h1></div><span className="rounded-full border border-white/10 px-2.5 py-1 text-[9px] font-semibold text-gray-400">{rooms.length} SPACES</span></div>
          <div className="scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch", touchAction: "pan-x" }}>
            {rooms.map(room => (
              <article key={room.title} className="min-w-[260px] snap-start rounded-2xl border border-[#C9A84C]/25 bg-[#12171d] p-3 shadow-[0_6px_20px_rgba(201,168,76,0.06)] sm:min-w-[280px]">
                <div className="mb-3"><div className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#C9A84C]" /><span className="text-[8px] font-bold tracking-[0.12em] text-[#C9A84C]">{room.topic}</span></div><h2 className="mt-1 text-[15px] font-bold tracking-tight">{room.title}</h2></div>
                <div className="flex items-center gap-2.5">
                  {room.members.map(member => <RoomAvatar key={`${room.title}-${member}`} name={member} />)}
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#C9A84C]/50 text-xs font-bold text-[#C9A84C]">+{room.count}</div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="hub-composer" className="my-3 rounded-2xl border border-white/[0.08] bg-[#141920] p-3">
          <div className="flex items-center gap-3"><Avatar name="Faisal Orax" photo={profilePhoto || "/avatar-faisal-round.png"} size="h-9 w-9" />
            {composerOpen ? <textarea autoFocus value={composer} onChange={event => setComposer(event.target.value)} rows={2} placeholder="Share a market insight, property update, or RWA idea..." className="min-w-0 flex-1 resize-none bg-transparent text-sm text-white outline-none placeholder:text-gray-500" /> : <button type="button" onClick={() => setComposerOpen(true)} className="min-w-0 flex-1 text-left text-sm text-gray-400">Share a market insight or property update...</button>}
            <button type="button" onClick={publish} className="shrink-0 rounded-xl bg-[#C9A84C] px-4 py-2 text-xs font-extrabold text-black transition-colors hover:bg-[#E0C36A]">Post</button>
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
              <article id={post.id} key={post.id} onClick={() => setExpandedPosts(current => current.includes(post.id) ? current.filter(id => id !== post.id) : [...current, post.id])} className="min-w-0 cursor-pointer space-y-3 overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#141920] p-4 shadow-[0_8px_28px_rgba(0,0,0,0.18)] transition-colors active:bg-[#202223] sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="relative shrink-0"><Avatar name={post.author} photo={post.photo} size="h-11 w-11" /></div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex min-w-0 items-center gap-1.5"><span className="truncate text-[15px] font-extrabold tracking-tight text-white">{post.author}</span>{post.official && <BadgeCheck size={15} className="shrink-0 text-[#C9A84C]" />}<span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold ${post.sentiment === "Bullish" ? "bg-emerald-400/10 text-emerald-400" : "bg-rose-400/10 text-rose-400"}`}>{post.sentiment}</span></div>
                    <p className="mt-0.5 truncate text-[12px] text-gray-300">{post.role}</p>
                    <p className="mt-0.5 text-[10px] text-gray-500">{post.time} · {post.influence}</p>
                  </div>
                  <div className="relative shrink-0">
                    <button type="button" aria-label="Post options" onClick={event => { event.stopPropagation(); setOpenMenuFor(current => current === post.id ? null : post.id); }} className="rounded-lg p-1 text-[#C9A84C] hover:bg-white/5"><MoreHorizontal size={20} /></button>
                    {openMenuFor === post.id && <div className="absolute right-0 top-8 z-20 w-40 overflow-hidden rounded-xl border border-white/10 bg-[#242729] p-1 shadow-xl"><button type="button" onClick={event => { event.stopPropagation(); toggle(saved, setSaved, post.id); setOpenMenuFor(null); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-gray-200 hover:bg-white/5"><Bookmark size={13} />{isSaved ? "Remove saved post" : "Save post"}</button><button type="button" onClick={event => { event.stopPropagation(); copyPostLink(post.id); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-gray-200 hover:bg-white/5"><Share2 size={13} />Copy post link</button></div>}
                  </div>
                </div>
                {post.official && <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#C9A84C]/10 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#C9A84C]"><Pin size={11} /> Official announcement</div>}
                <h3 className="text-[15px] font-bold leading-snug text-white sm:text-base">{post.title}</h3>
                <p className="text-[14px] leading-[1.65] text-[#d1d3d5]">{isExpanded ? post.body : `${post.body.slice(0, 220)}${post.body.length > 220 ? "..." : ""}`}{!isExpanded && post.body.length > 220 && <span className="font-semibold text-[#C9A84C]"> Read all</span>}</p>
                {post.symbols && <div className="flex flex-wrap gap-2">{post.symbols.map(symbol => <span key={symbol.label} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${symbol.tone === "green" ? "bg-emerald-400/10 text-emerald-400" : symbol.tone === "red" ? "bg-rose-400/10 text-rose-400" : "bg-[#C9A84C]/10 text-[#D4AF37]"}`}><span>{symbol.label}</span><span className="opacity-80">{symbol.value}</span></span>)}</div>}
                {post.media && <div className="max-w-full overflow-hidden rounded-xl border border-white/[0.07] bg-[#0e1011]"><img src={post.media} alt={`${post.author} post media`} className={`block h-44 w-full max-w-full ${post.official ? "object-contain p-6" : "object-cover"}`} /></div>}
                {!post.media && post.metric && <InsightCard metric={post.metric} />}
                <div className="flex flex-wrap gap-x-2.5 gap-y-1">{post.tags.map(tag => <span key={tag} className="text-[11px] font-semibold text-[#C9A84C]">{tag}</span>)}</div>
                {isExpanded && <div className="rounded-xl border border-white/[0.07] bg-black/30 p-3 text-[11px] leading-relaxed text-gray-400"><span className="font-bold text-[#C9A84C]">Market context</span><p className="mt-1">Review official documents, settlement information, and risk disclosures before making an investment decision.</p></div>}
                <div className="grid grid-cols-4 gap-1 border-t border-white/[0.08] pt-3 text-xs text-gray-300">
                  <button type="button" onClick={event => { event.stopPropagation(); toggle(liked, setLiked, post.id); }} className={`flex min-w-0 items-center justify-center gap-1.5 rounded-lg py-1.5 hover:bg-white/[0.04] hover:text-[#C9A84C] ${isLiked ? "text-[#C9A84C]" : ""}`} aria-label="Like post"><ThumbsUp size={17} />{post.likes + (isLiked ? 1 : 0)}</button>
                  <button type="button" onClick={event => { event.stopPropagation(); toggle(commenting, setCommenting, post.id); }} className={`flex min-w-0 items-center justify-center gap-1.5 rounded-lg py-1.5 hover:bg-white/[0.04] hover:text-[#C9A84C] ${isCommenting ? "text-[#C9A84C]" : ""}`} aria-label="Comment on post"><MessageCircle size={17} />{post.comments}</button>
                  <button type="button" onClick={event => { event.stopPropagation(); setInlineStatus("Token tipping is not enabled for this post yet."); }} className="flex min-w-0 items-center justify-center gap-1.5 rounded-lg py-1.5 hover:bg-white/[0.04] hover:text-amber-300" aria-label="Send a token tip"><Coins size={17} className="text-amber-300" /><span className="hidden sm:inline">Tip</span></button>
                  <button type="button" onClick={event => { event.stopPropagation(); navigator.clipboard?.writeText(`${window.location.origin}/hub#${post.id}`); setInlineStatus("Post link copied."); }} className="flex min-w-0 items-center justify-center gap-1.5 rounded-lg py-1.5 hover:bg-white/[0.04] hover:text-[#C9A84C]" aria-label="Share post"><Share2 size={17} /></button>
                </div>
                {isCommenting && <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/30 p-2" onClick={event => event.stopPropagation()}><input value={commentDraft[post.id] || ""} onChange={event => setCommentDraft(current => ({ ...current, [post.id]: event.target.value }))} placeholder="Write a thoughtful reply..." className="min-w-0 flex-1 bg-transparent px-1 text-xs text-white outline-none placeholder:text-gray-500" /><button type="button" onClick={() => { setCommentDraft(current => ({ ...current, [post.id]: "" })); setCommenting(current => current.filter(id => id !== post.id)); setInlineStatus("Reply added to the conversation."); }} className="rounded-lg bg-[#C9A84C] px-3 py-1.5 text-[10px] font-bold text-black">Send</button></div>}
                <div className="flex items-center justify-between border-t border-white/[0.04] pt-2.5"><span className="text-[9px] text-gray-500">{post.reposts.toLocaleString()} community shares</span><button type="button" onClick={event => { event.stopPropagation(); toggle(followed, setFollowed, post.author); }} className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${isFollowed ? "text-[#C9A84C]" : "text-gray-400 hover:text-white"}`}>{isFollowed ? <><Check size={12} /> Following</> : "+ Follow author"}</button></div>
              </article>
            );
          })}
        </section>

        {!filtered.length && <div className="rounded-2xl border border-white/[0.07] bg-[#121414] px-6 py-14 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#C9A84C]/10 text-[#C9A84C]"><Search size={20} /></div><h3 className="mt-4 text-sm font-bold">{query ? "No matching posts" : tab === "Following" ? "Your feed starts here" : "Nothing to show yet"}</h3><p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-gray-500">{query ? "Try another name, project, or topic." : tab === "Following" ? "Follow community members to see their updates here." : "Check another Hub feed or share the first update."}</p></div>}
        {inlineStatus && <p role="status" className="mx-1 mt-2 text-center text-[11px] text-[#D4AF37]">{inlineStatus}</p>}
        <footer className="flex items-center justify-center gap-2 px-4 py-6 text-[10px] text-[#8995a8]"><CheckCircle2 size={13} className="text-[#C9A84C]" />Official Orax Bond announcements are marked and sourced from the network.</footer>
      </main>
    </div>
  );
}

export { seedPosts };
