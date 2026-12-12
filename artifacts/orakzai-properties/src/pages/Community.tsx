import { useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  BadgeCheck,
  Bell,
  Bookmark,
  CalendarDays,
  Check,
  CheckCircle2,
  Coins,
  ImagePlus,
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
  influence?: string;
  title?: string;
  time: string;
  sentiment?: "Bullish" | "Bearish";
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
  { title: "Property Lounge", topic: "PROPERTY · LIVE DISCUSSION", members: ["Faisal", "Sana", "Hamza", "Ayesha"], count: 12 },
  { title: "Talking VC", topic: "FOUNDERS · INVESTORS", members: ["Orax", "Raza", "Zara", "Ali"], count: 7 },
  { title: "RWA Builders", topic: "TOKENIZATION · RESEARCH", members: ["Faisal", "Noor", "Hadi", "Mina"], count: 18 },
];

const suggestedPeople = [
  { name: "Sana Malik", role: "Property analyst", tone: "from-[#C5A34B] to-[#80601b]" },
  { name: "Hamza Khan", role: "RWA community member", tone: "from-[#b89c55] to-[#62522b]" },
  { name: "Ayesha Noor", role: "Real-estate investor", tone: "from-[#a58c4b] to-[#514323]" },
];

function initials(name: string) {
  return name.split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase();
}

function Avatar({ name, photo, size = "h-11 w-11" }: { name: string; photo?: string | null; size?: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <div className={`${size} relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-[#343a42] bg-[#20252c]`} aria-label={name}>
      {photo && !imageFailed ? <img src={photo} alt="" aria-hidden="true" onError={() => setImageFailed(true)} className="absolute inset-0 h-full w-full object-cover" /> : <span className="text-[11px] font-semibold tracking-wide text-[#d9c78e]">{initials(name)}</span>}
    </div>
  );
}

function InsightCard({ metric }: { metric: NonNullable<FeedPost["metric"]> }) {
  return (
    <div className="rounded-xl border border-[#242A32] bg-[#0d1116] px-3.5 py-3 sm:px-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#9299A4]">{metric.label}</p>
          <p className="mt-1 text-lg font-semibold tracking-tight text-[#F5F5F5]">{metric.value}</p>
          <p className="mt-1 text-[10px] leading-relaxed text-[#9299A4]">{metric.detail}</p>
        </div>
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#C5A34B]/10 text-[#C5A34B]"><TrendingUp size={17} /></div>
      </div>
      <div className="mt-3 flex h-5 items-end gap-1 opacity-65" aria-hidden="true">
        {[12, 18, 14, 22, 17, 27, 21, 31, 25, 35, 29, 39].map((height, index) => (
          <span key={index} className="flex-1 rounded-t-sm bg-[#C5A34B]" style={{ height: `${Math.round(height * 0.45)}px` }} />
        ))}
      </div>
    </div>
  );
}

function RoomAvatar({ name }: { name: string }) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <Avatar name={name} size="h-6 w-6" />
      <span className="max-w-[70px] truncate text-[10px] text-[#9299A4]">{name}</span>
    </div>
  );
}

export default function Community() {
  const profilePhoto = useProfilePhoto();
  const [, nav] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<Tab>("For You");
  const [query, setQuery] = useState("");
  const [composer, setComposer] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerMedia, setComposerMedia] = useState<string | null>(null);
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

  const filtered = useMemo(() => posts.filter(post => {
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
    if (!composer.trim() && !composerMedia) {
      setComposerOpen(true);
      setInlineStatus("Add a note or an image before publishing.");
      return;
    }
    setPosts(current => [{
      id: `user-${Date.now()}`,
      author: "You",
      role: "Orax community member",
      time: "Just now",
      body: composer.trim(),
      tags: [],
      photo: profilePhoto || "/avatar-faisal-round.png",
      media: composerMedia || undefined,
      likes: 0,
      comments: 0,
      reposts: 0,
    }, ...current]);
    setComposer("");
    setComposerMedia(null);
    setComposerOpen(false);
    setInlineStatus("Your post is now on the Hub feed.");
    setTab("For You");
  };

  const attachImage = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setInlineStatus("Choose an image file to attach.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setComposerMedia(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
    setComposerOpen(true);
  };

  const copyPostLink = (id: string) => {
    navigator.clipboard?.writeText(`${window.location.origin}/hub#${id}`);
    setInlineStatus("Post link copied.");
    setOpenMenuFor(null);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#080A0D] pb-4 font-sans antialiased text-[#F5F5F5]">
      <header className="sticky top-0 z-50 border-b border-[#242A32] bg-[#080A0D]/95 backdrop-blur-xl">
        <div className="relative mx-auto flex h-16 w-full max-w-6xl items-center gap-2 px-3 sm:gap-4 sm:px-5">
          <button type="button" onClick={() => nav("/hub")} aria-label="ORAX Hub home" className="flex shrink-0 items-center gap-2 rounded-lg px-1 text-left">
            <img src="/orax-logo.png" alt="ORAX" className="h-8 w-8 rounded-lg object-contain" />
            <span className="hidden sm:block"><span className="block text-[12px] font-bold tracking-[0.12em]">ORAX</span><span className="block text-[9px] text-[#9299A4]">Network</span></span>
          </button>
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#242A32] bg-[#11151B] px-3 transition-colors focus-within:border-[#C5A34B]/60 sm:max-w-xl">
            <Search size={17} className="shrink-0 text-[#9299A4]" />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search the network" aria-label="Search Hub" className="min-w-0 flex-1 bg-transparent text-[13px] text-[#F5F5F5] outline-none placeholder:text-[#9299A4]" />
            {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="text-[#9299A4] hover:text-white"><X size={15} /></button>}
          </label>
          <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button type="button" aria-label="Discover people" title="Discover people" onClick={() => { setPeopleOpen(value => !value); setCalendarOpen(false); }} className={`grid h-9 w-8 place-items-center rounded-lg transition-colors sm:w-9 ${peopleOpen ? "bg-[#171C23] text-[#C5A34B]" : "text-[#9299A4] hover:bg-[#171C23] hover:text-[#F5F5F5]"}`}><UserPlus size={18} /></button>
            <button type="button" aria-label="Community calendar" title="Community calendar" onClick={() => { setCalendarOpen(value => !value); setPeopleOpen(false); }} className={`grid h-9 w-8 place-items-center rounded-lg transition-colors sm:w-9 ${calendarOpen ? "bg-[#171C23] text-[#C5A34B]" : "text-[#9299A4] hover:bg-[#171C23] hover:text-[#F5F5F5]"}`}><CalendarDays size={18} /></button>
            <button type="button" aria-label="Hub notifications" title="Hub notifications" onClick={() => nav("/notifications")} className="relative grid h-9 w-8 place-items-center rounded-lg text-[#9299A4] transition-colors hover:bg-[#171C23] hover:text-[#F5F5F5] sm:w-9"><MessageCircle size={18} /><span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#C5A34B]" /></button>
            <button type="button" aria-label="Open profile" title="Profile" onClick={() => nav("/profile-center")} className="ml-1 rounded-full ring-1 ring-[#343a42] transition hover:ring-[#C5A34B]/60"><Avatar name="Faisal Orax" photo={profilePhoto || "/avatar-faisal-round.png"} size="h-8 w-8" /></button>
          </div>
          {peopleOpen && (
            <div className="absolute right-12 top-[58px] z-[70] w-[min(330px,calc(100vw-24px))] rounded-xl border border-[#242A32] bg-[#11151B] p-4 shadow-xl sm:right-16">
              <div className="mb-3 flex items-center justify-between"><div><p className="text-sm font-semibold">Discover people</p><p className="mt-0.5 text-[10px] text-[#9299A4]">Connect with the Orax community</p></div><button type="button" aria-label="Close suggestions" onClick={() => setPeopleOpen(false)} className="rounded-lg p-1 text-[#9299A4] hover:bg-[#171C23]"><X size={16} /></button></div>
              <div className="space-y-2">
                {suggestedPeople.map(person => {
                  const isFollowed = followedPeople.includes(person.name);
                  return <div key={person.name} className="flex items-center gap-2.5 rounded-lg bg-[#171C23] p-2.5"><div className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br ${person.tone} text-[10px] font-semibold text-white`}>{initials(person.name)}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{person.name}</p><p className="truncate text-[10px] text-[#9299A4]">{person.role}</p></div><button type="button" onClick={() => toggle(followedPeople, setFollowedPeople, person.name)} className={`rounded-lg px-2.5 py-1.5 text-[10px] font-semibold ${isFollowed ? "border border-[#343a42] text-[#9299A4]" : "bg-[#C5A34B] text-[#080A0D]"}`}>{isFollowed ? "Following" : "Follow"}</button></div>;
                })}
              </div>
            </div>
          )}
          {calendarOpen && (
            <div className="absolute right-10 top-[58px] z-[70] w-[min(300px,calc(100vw-24px))] rounded-xl border border-[#242A32] bg-[#11151B] p-4 shadow-xl sm:right-12">
              <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold">Community calendar</p><p className="mt-1 text-[11px] leading-relaxed text-[#9299A4]">There are no community events scheduled right now.</p></div><button type="button" aria-label="Close calendar" onClick={() => setCalendarOpen(false)} className="rounded-lg p-1 text-[#9299A4] hover:bg-[#171C23]"><X size={16} /></button></div>
              <button type="button" onClick={() => { setComposerOpen(true); setCalendarOpen(false); document.getElementById("hub-composer")?.scrollIntoView({ behavior: "smooth", block: "center" }); }} className="mt-3 w-full rounded-lg border border-[#343a42] bg-[#171C23] px-3 py-2 text-xs font-semibold text-[#F5F5F5] hover:border-[#C5A34B]/50">Start a community post</button>
            </div>
          )}
        </div>
      </header>

      <nav aria-label="Hub feed categories" className="sticky top-16 z-40 border-b border-[#242A32] bg-[#080A0D]/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-stretch px-2 sm:px-5">
          {tabs.map(item => <button key={item} type="button" onClick={() => setTab(item)} aria-pressed={tab === item} className={`relative min-w-0 flex-1 px-2 py-3.5 text-[12px] font-semibold transition-colors sm:flex-none sm:px-6 ${tab === item ? "text-[#F5F5F5]" : "text-[#9299A4] hover:text-[#F5F5F5]"}`}>
            {item}{tab === item && <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-[#C5A34B] sm:left-6 sm:right-6" />}
          </button>)}
        </div>
      </nav>

      <main className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-5 px-3 pb-[calc(104px+env(safe-area-inset-bottom))] pt-4 sm:px-5 sm:pt-6 lg:grid-cols-[minmax(0,1fr)_304px] lg:gap-7">
        <section aria-label="Community feed" className="order-2 min-w-0 lg:order-1">
          <div className="mb-4 px-0.5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#C5A34B]">ORAX · PROFESSIONAL NETWORK</p>
            <h1 className="mt-1 text-[19px] font-semibold tracking-tight text-[#F5F5F5] sm:text-[21px]">Hub</h1>
            <p className="mt-1 text-[12px] text-[#9299A4]">Property, markets and real-world assets.</p>
          </div>

          <section id="hub-composer" className="mb-4 rounded-xl border border-[#242A32] bg-[#11151B] p-3.5 sm:p-4">
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={event => attachImage(event.target.files?.[0])} />
            <div className="flex items-start gap-3">
              <Avatar name="Faisal Orax" photo={profilePhoto || "/avatar-faisal-round.png"} size="h-9 w-9" />
              <div className="min-w-0 flex-1">
                {composerOpen ? <textarea autoFocus value={composer} onChange={event => setComposer(event.target.value)} rows={3} placeholder="Share a market insight or property update..." className="min-h-[76px] w-full resize-y bg-transparent py-1 text-[13px] leading-relaxed text-[#F5F5F5] outline-none placeholder:text-[#9299A4]" /> : <div className="flex items-center gap-2"><button type="button" onClick={() => setComposerOpen(true)} className="min-w-0 flex-1 py-2 text-left text-[13px] text-[#9299A4] hover:text-[#F5F5F5]">Share a market insight or property update...</button><button type="button" aria-label="Attach image" title="Attach image" onClick={() => fileInputRef.current?.click()} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#9299A4] hover:bg-[#171C23] hover:text-[#C5A34B]"><ImagePlus size={17} /></button></div>}
                {composerMedia && <div className="relative mt-2 inline-block"><img src={composerMedia} alt="Selected post attachment" className="max-h-40 max-w-full rounded-lg border border-[#242A32] object-cover" /><button type="button" aria-label="Remove attached image" onClick={() => setComposerMedia(null)} className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"><X size={14} /></button></div>}
                {(composerOpen || composerMedia) && <div className="mt-2 flex items-center justify-between border-t border-[#242A32] pt-2.5">
                  <div className="flex items-center gap-2"><button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[10px] font-medium text-[#9299A4] hover:bg-[#171C23] hover:text-[#C5A34B]"><ImagePlus size={15} /> Add image</button><span className="hidden text-[10px] text-[#9299A4] sm:inline">Share a considered, useful update.</span></div>
                  <div className="flex items-center gap-2"><button type="button" onClick={() => { setComposerOpen(false); setComposer(""); setComposerMedia(null); }} className="rounded-md px-2 py-1.5 text-[10px] font-medium text-[#9299A4] hover:text-white">Cancel</button><button type="button" onClick={publish} className="rounded-lg bg-[#C5A34B] px-3.5 py-2 text-[11px] font-semibold text-[#080A0D] transition-colors hover:bg-[#d3b765]">Publish</button></div>
                </div>}
              </div>
            </div>
          </section>

          <div className="mb-2 flex items-center justify-between px-0.5">
            <div><h2 className="text-[14px] font-semibold text-[#F5F5F5]">{tab === "For You" ? "Your network feed" : tab === "Following" ? "Following" : tab === "Recent" ? "Recent updates" : "Network news"}</h2><p className="mt-0.5 text-[10px] text-[#9299A4]">{filtered.length} {filtered.length === 1 ? "update" : "updates"}</p></div>
            <span className="text-[10px] text-[#9299A4]">Latest activity</span>
          </div>

          <section aria-label={`${tab} posts`} className="flex flex-col gap-2.5">
            {filtered.map(post => {
              const isLiked = liked.includes(post.id);
              const isSaved = saved.includes(post.id);
              const isFollowed = followed.includes(post.author);
              const isExpanded = expandedPosts.includes(post.id);
              const isCommenting = commenting.includes(post.id);
              return <article id={post.id} key={post.id} className="min-w-0 overflow-hidden rounded-xl border border-[#242A32] bg-[#11151B] p-3.5 sm:p-4">
                <div className="flex min-w-0 items-start gap-2.5">
                  <Avatar name={post.author} photo={post.photo} size="h-10 w-10" />
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-1.5"><span className="truncate text-[13px] font-semibold text-[#F5F5F5]">{post.author}</span>{post.official && <BadgeCheck size={14} className="shrink-0 text-[#C5A34B]" aria-label="Verified organization" />}{post.sentiment && <span className={`ml-auto shrink-0 rounded px-1.5 py-0.5 text-[9px] font-medium ${post.sentiment === "Bullish" ? "bg-[#22B889]/10 text-[#22B889]" : "bg-[#E15D64]/10 text-[#E15D64]"}`}>{post.sentiment}</span>}</div>
                    <p className="mt-0.5 truncate text-[11px] text-[#b1b7c0]">{post.role}</p>
                    <p className="mt-0.5 text-[10px] text-[#9299A4]">{post.time}{post.influence && <> <span className="px-0.5">·</span> {post.influence}</>}</p>
                  </div>
                  <div className="relative shrink-0">
                    <button type="button" aria-label="Post options" onClick={() => setOpenMenuFor(current => current === post.id ? null : post.id)} className="rounded-md p-1 text-[#9299A4] hover:bg-[#171C23] hover:text-white"><MoreHorizontal size={18} /></button>
                    {openMenuFor === post.id && <div className="absolute right-0 top-8 z-20 w-40 overflow-hidden rounded-lg border border-[#242A32] bg-[#171C23] p-1 shadow-xl"><button type="button" onClick={() => { toggle(saved, setSaved, post.id); setOpenMenuFor(null); }} className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[11px] text-[#F5F5F5] hover:bg-white/5"><Bookmark size={13} />{isSaved ? "Remove saved post" : "Save post"}</button><button type="button" onClick={() => copyPostLink(post.id)} className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[11px] text-[#F5F5F5] hover:bg-white/5"><Share2 size={13} />Copy post link</button></div>}
                  </div>
                </div>
                {post.official && <div className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#C5A34B]"><Pin size={11} /> Official announcement</div>}
                {post.title && <h3 className="mt-3 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-[#F5F5F5]">{post.title}</h3>}
                <p className={`${post.title ? "mt-1.5" : "mt-3"} whitespace-pre-wrap text-[13px] leading-[1.6] text-[#c5c9cf]`}>{isExpanded ? post.body : `${post.body.slice(0, 220)}${post.body.length > 220 ? "…" : ""}`}{!isExpanded && post.body.length > 220 && <button type="button" onClick={() => toggle(expandedPosts, setExpandedPosts, post.id)} className="ml-1 font-medium text-[#C5A34B]">Read more</button>}</p>
                {post.media && <div className="mt-3 aspect-video overflow-hidden rounded-lg border border-[#242A32] bg-[#080A0D]"><img src={post.media} alt={`${post.author} post attachment`} className={`block h-full w-full ${post.official ? "object-contain p-5" : "object-cover"}`} /></div>}
                {post.symbols && <div className="mt-3 flex flex-wrap gap-1.5">{post.symbols.map(symbol => <span key={symbol.label} className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-medium ${symbol.tone === "green" ? "border-[#22B889]/20 bg-[#22B889]/[0.06] text-[#22B889]" : symbol.tone === "red" ? "border-[#E15D64]/20 bg-[#E15D64]/[0.06] text-[#E15D64]" : "border-[#343a42] bg-[#171C23] text-[#d4c28a]"}`}><span>{symbol.label}</span><span className="text-current/80">{symbol.value}</span></span>)}</div>}
                {post.metric && <div className="mt-3"><InsightCard metric={post.metric} /></div>}
                {post.tags.length > 0 && <div className="mt-3 flex flex-wrap gap-x-2.5 gap-y-1">{post.tags.map(tag => <span key={tag} className="text-[10px] font-medium text-[#C5A34B]">{tag}</span>)}</div>}
                {isExpanded && <div className="mt-3 rounded-lg border border-[#242A32] bg-[#0d1116] p-3 text-[11px] leading-relaxed text-[#9299A4]"><span className="font-semibold text-[#c5c9cf]">Due diligence</span><p className="mt-1">Review official documents, settlement information, and risk disclosures before making an investment decision.</p></div>}
                <div className="mt-3 grid grid-cols-4 border-t border-[#242A32] pt-2">
                  <button type="button" onClick={() => toggle(liked, setLiked, post.id)} className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-[10px] text-[#9299A4] transition-colors hover:bg-[#171C23] hover:text-[#C5A34B] ${isLiked ? "text-[#C5A34B]" : ""}`} aria-label="Like post"><ThumbsUp size={15} />{post.likes + (isLiked ? 1 : 0)}</button>
                  <button type="button" onClick={() => toggle(commenting, setCommenting, post.id)} className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-[10px] text-[#9299A4] transition-colors hover:bg-[#171C23] hover:text-[#C5A34B] ${isCommenting ? "text-[#C5A34B]" : ""}`} aria-label="Comment on post"><MessageCircle size={15} />{post.comments}</button>
                  <button type="button" onClick={() => setInlineStatus("Token tipping is not enabled for this post yet.")} className="flex items-center justify-center gap-1.5 rounded-md py-2 text-[10px] text-[#9299A4] transition-colors hover:bg-[#171C23] hover:text-[#C5A34B]" aria-label="Send a token tip"><Coins size={15} /><span>Tip</span></button>
                  <button type="button" onClick={() => copyPostLink(post.id)} className="flex items-center justify-center gap-1.5 rounded-md py-2 text-[10px] text-[#9299A4] transition-colors hover:bg-[#171C23] hover:text-[#C5A34B]" aria-label="Share post"><Share2 size={15} /><span>Share</span></button>
                </div>
                {isCommenting && <div className="mt-2 flex items-center gap-2 rounded-lg border border-[#242A32] bg-[#0d1116] p-2"><input value={commentDraft[post.id] || ""} onChange={event => setCommentDraft(current => ({ ...current, [post.id]: event.target.value }))} placeholder="Write a thoughtful reply..." className="min-w-0 flex-1 bg-transparent px-1 text-xs text-[#F5F5F5] outline-none placeholder:text-[#9299A4]" /><button type="button" onClick={() => { setCommentDraft(current => ({ ...current, [post.id]: "" })); setCommenting(current => current.filter(id => id !== post.id)); setInlineStatus("Reply added to the conversation."); }} className="rounded-md bg-[#C5A34B] px-3 py-1.5 text-[10px] font-semibold text-[#080A0D]">Send</button></div>}
                <div className="mt-1 flex items-center justify-between gap-2"><span className="text-[9px] text-[#9299A4]">{post.reposts.toLocaleString()} shares</span><button type="button" onClick={() => toggle(followed, setFollowed, post.author)} className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-[10px] font-medium ${isFollowed ? "text-[#C5A34B]" : "text-[#9299A4] hover:text-[#F5F5F5]"}`}>{isFollowed ? <><Check size={12} /> Following</> : "+ Follow"}</button></div>
              </article>;
            })}
          </section>

          {!filtered.length && <div className="rounded-xl border border-[#242A32] bg-[#11151B] px-6 py-12 text-center"><div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#171C23] text-[#9299A4]"><Search size={17} /></div><h3 className="mt-3 text-sm font-semibold">{query ? "No matching updates" : tab === "Following" ? "Your feed starts here" : "Nothing to show yet"}</h3><p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[#9299A4]">{query ? "Try another name, project, or topic." : tab === "Following" ? "Follow community members to see their updates here." : "Share the first update with your network."}</p></div>}
          {inlineStatus && <p role="status" className="mt-2 px-1 text-center text-[11px] text-[#C5A34B]">{inlineStatus}</p>}
          <footer className="flex items-center justify-center gap-2 px-3 py-5 text-center text-[10px] text-[#9299A4]"><CheckCircle2 size={13} className="shrink-0 text-[#C5A34B]" />Official Orax Bond announcements are marked and sourced from the network.</footer>
        </section>

        <aside aria-label="Network discovery" className="order-1 min-w-0 lg:sticky lg:top-[142px] lg:order-2">
          <section aria-label="Communities" className="rounded-xl border border-[#242A32] bg-[#11151B] p-3.5 sm:p-4">
            <div className="mb-3 flex items-center justify-between"><div><p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#C5A34B]">Orakzai Network</p><h2 className="mt-1 text-[14px] font-semibold">Communities to explore</h2></div><span className="text-[10px] text-[#9299A4]">{rooms.length} spaces</span></div>
            <div className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
              {rooms.map(room => (
                <article key={room.title} className="w-[min(82vw,260px)] shrink-0 snap-start rounded-lg border border-[#242A32] bg-[#0d1116] p-3 lg:w-full">
                  <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-[#9299A4]">{room.topic}</p>
                  <h3 className="mt-1 text-[13px] font-semibold text-[#F5F5F5]">{room.title}</h3>
                  <div className="mt-2 flex items-center gap-2 overflow-hidden">{room.members.slice(0, 3).map(member => <RoomAvatar key={`${room.title}-${member}`} name={member} />)}<span className="shrink-0 text-[9px] text-[#9299A4]">+{room.count}</span></div>
                  <button type="button" onClick={() => setInlineStatus(`${room.title}: community conversations are not available yet.`)} className="mt-3 w-full rounded-md border border-[#343a42] px-2.5 py-1.5 text-[10px] font-semibold text-[#F5F5F5] transition-colors hover:border-[#C5A34B]/50 hover:text-[#C5A34B]">View community</button>
                </article>
              ))}
            </div>
          </section>
          <section className="mt-3 rounded-xl border border-[#242A32] bg-[#11151B] p-3.5 sm:p-4">
            <h2 className="text-[12px] font-semibold">A better network starts with trust</h2>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#9299A4]">Review documentation and risk disclosures. Keep conversations transparent, useful and respectful.</p>
          </section>
        </aside>
      </main>
    </div>
  );
}
