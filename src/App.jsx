import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import YT from "./data/yt.json";

const ease = [0.22, 1, 0.36, 1];
const BASE = import.meta.env.BASE_URL;
const M = `${BASE}m/`;
const JOB = "https://jobs.ashbyhq.com/filmhub/0090f323-5226-4c0f-a0d5-c4f9fbbdbadd";
const CH = "https://www.youtube.com/@pickrelay";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const HERO_WORDS = ["horror fans.", "couples.", "film lovers.", "families."];

/* the three cuts. Kept pieces are seconds inside the trailer already on youtube.com/@pickrelay. */
const SHORTS = [
  {
    id: "penn", tab: "Penn & Teller", file: "relay-penn", len: 33, yt: "RCjfas_N3fs", srcLen: 120,
    film: "Penn & Teller: Fool Us", kind: "Magic, comedy",
    kept: [[0, 5.9], [6.9, 15.45], [55.5, 66.4], [112.68, 117.3]],
    before: { line: "World-class magic. One mission: fool Penn & Teller.", views: 62 },
    after: "You've never seen a card trick like this",
    why: "The best moment is a toilet plunger stuck to Teller's forehead, and it sits a full minute into the trailer. The cut gets there in under twenty seconds and ends on the host saying they have no idea how he did it.",
    copy: {
      "YouTube Shorts": "You've never seen a card trick like this 🪠 | Penn & Teller: Fool Us, now on Relay",
      Instagram: "A card trick, a toilet plunger and Teller's forehead. Did he fool them?\n\nPenn & Teller: Fool Us is streaming on Relay. No ads.",
      TikTok: "wait for the plunger 😭 #pennandteller #magic #cardtrick #relay",
    },
  },
  {
    id: "dog", tab: "Dog Patrol", file: "relay-dog", len: 36, yt: "93gmfy3vErQ", srcLen: 102,
    film: "Dog Patrol: Operation Santa Paws", kind: "Family, Christmas",
    kept: [[9.3, 11.1], [13.9, 17.1], [18.1, 20.44], [22.5, 25.1], [47.2, 55.8], [57.85, 62.4], [66.36, 71.4], [75.4, 76.7], [79.8, 81.0], [89.63, 92.18]],
    before: { line: "Dog Patrol: Operation Santa Paws | Official Trailer | Relay", views: 108 },
    after: "Your Christmas movie night needs more dogs",
    why: "It's December, and families are picking a movie for tonight. This trailer did very well on Filmhub's own channel. The cut keeps the jewel heist, the reward, the dogs and the race to the toy shop, and drops the slow setup.",
    copy: {
      "YouTube Shorts": "Your Christmas movie night needs more dogs 🐶🎄 | Dog Patrol: Operation Santa Paws",
      Instagram: "Stolen jewels, a toy shop, a reward and a team of very good dogs. Cuba Gooding Jr. plays the sheriff.\n\nDog Patrol: Operation Santa Paws is streaming on Relay.",
      TikTok: "family movie night, sorted 🎄🐾 #christmasmovies #familymovie #relay",
    },
  },
  {
    id: "brick", tab: "Brick x Brick", file: "relay-brick", len: 35, yt: "yTJ8aixkN2Q", srcLen: 127,
    film: "Brick x Brick with JCSU Football", kind: "Sports documentary",
    kept: [[0, 4.9], [9.6, 14.5], [15.4, 28.6], [28.75, 35.1], [56.2, 59.2]],
    before: { line: "Decades of losing. One team said enough.", views: 56 },
    after: "For anyone who loves an underdog team",
    why: "Sports fans share locker-room speeches. The coach's \"if you ain't willing\" talk and \"ain't no finger pointing\" are the parts people quote, so the cut is built around them and ends on a leaping catch.",
    copy: {
      "YouTube Shorts": "For anyone who loves an underdog team 🏈 | Brick x Brick with JCSU Football",
      Instagram: "Last year they started eight and one and still missed out. This year feels different.\n\nBrick x Brick with JCSU Football is streaming on Relay.",
      TikTok: "\"ain't no finger pointing\" 🏈 #hbcufootball #jcsu #relay",
    },
  },
];

const PLAN = [
  ["A feeling first, then the film", "Open every short with one line for the person watching: horror fans, couples, families. Then the trailer's best moment, with captions people can read on mute. Your first Shorts worked exactly like this."],
  ["One theme a week from your own Collections", "Relay already groups films as True Crime, Love Up Close, Ski & Snowboard Films. Each week becomes three to five shorts from one collection, timed to the season, like Christmas right now."],
  ["Two hooks for every film", "Post both, look again after a few days, keep the one people watched longer and write down why. After a month you know which lines sell Relay."],
  ["Give every producer a short to share", "Filmhub already talks to each filmmaker. Send them the cut of their own film so they post it too. Their fans become Relay's first subscribers."],
];

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    let lenis, id = 0, alive = true;
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      const href = a?.getAttribute("href");
      if (!a || !href || href === "#" || !lenis) return;
      const el = document.querySelector(href);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -84 }); }
    };
    import("lenis").then(({ default: Lenis }) => {
      if (!alive) return;
      lenis = new Lenis({ lerp: 0.1 });
      const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
      id = requestAnimationFrame(raf);
    });
    document.addEventListener("click", onClick);
    return () => { alive = false; cancelAnimationFrame(id); lenis?.destroy(); document.removeEventListener("click", onClick); };
  }, []);
}

function Reveal({ children, delay = 0, className = "", y = 22, as = "div", ...rest }) {
  const C = motion[as];
  return (
    <C className={className} initial={{ opacity: 0, y, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, delay, ease }} {...rest}>
      {children}
    </C>
  );
}

function RotatingWord({ word }) {
  return (
    <span className="relative inline-block h-[1.08em] overflow-hidden align-top">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={word} className="inline-flex" initial="hidden" animate="show" exit="exit">
          {word.split("").map((ch, k) => (
            <motion.span key={k} className="inline-block whitespace-pre text-lime"
              variants={{ hidden: { y: "100%", opacity: 0, filter: "blur(6px)" }, show: { y: 0, opacity: 1, filter: "blur(0px)" }, exit: { y: "-100%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.22, delay: k * 0.006, ease: "easeIn" } } }}
              transition={{ duration: 0.5, delay: k * 0.022, ease }}>{ch}</motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const BTN = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full transition duration-300 active:scale-[.97]";
const Chev = () => <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;

function ConceptStrip() {
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-7 items-center justify-center bg-lime px-3 text-center text-[12px] leading-none text-black">
      <span>Concept by <a href="https://dhruvpaleja.vercel.app" className="underline underline-offset-2">Dhruv Paleja</a> &middot; not an official Filmhub or Relay site</span>
    </div>
  );
}

function Nav() {
  return (
    <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="fixed inset-x-0 top-7 z-50 border-b border-white/8 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-8 px-5 sm:px-8">
        <a href="#top" aria-label="Back to top" className="flex items-baseline gap-2">
          <span className="font-display text-[21px] font-bold leading-none tracking-[-0.03em]">dhruv</span>
          <span className="hidden text-[14px] text-mute sm:inline">for Filmhub</span>
        </a>
        <nav className="mx-auto hidden items-center gap-8 text-[15px] text-soft md:flex">
          {[["#numbers", "What worked"], ["#shorts", "The cuts"], ["#plan", "The plan"], ["#me", "Me"]].map(([h, t]) => (
            <a key={h} href={h} className="transition hover:text-white">{t}</a>
          ))}
        </nav>
        <a href={JOB} className={`${BTN} cta ml-auto px-4 py-2 font-display text-[14px] font-bold md:ml-0`}>The role <Chev /></a>
      </div>
    </motion.header>
  );
}

/* live element: the phone plays every cut in turn, muted, with a progress line */
function HeroPhone() {
  const [i, setI] = useState(0);
  const [p, setP] = useState(0);
  const ref = useRef(null);
  const s = SHORTS[i];
  useEffect(() => { setP(0); const v = ref.current; if (v) { v.currentTime = 0; v.play?.().catch(() => {}); } }, [i]);
  return (
    <div className="relative mx-auto w-[min(76vw,296px)] lg:w-[316px]">
      <div className="phone relative aspect-[9/16] overflow-hidden bg-black">
        <video ref={ref} key={s.file} src={`${M}${s.file}.mp4`} poster={`${M}${s.file}.jpg`} muted playsInline autoPlay preload="metadata"
          onTimeUpdate={(e) => setP(e.currentTarget.currentTime / (e.currentTarget.duration || s.len))}
          onEnded={() => setI((i + 1) % SHORTS.length)} className="h-full w-full object-cover" />
        <div className="absolute inset-x-4 top-3 h-[3px] overflow-hidden rounded-full bg-white/20"><div className="h-full bg-lime" style={{ width: `${p * 100}%` }} /></div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Pick a cut">
        {SHORTS.map((x, k) => (
          <button key={x.id} role="tab" aria-selected={k === i} onClick={() => setI(k)}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition ${k === i ? "bg-lime text-black" : "bg-white/8 text-soft hover:bg-white/15"}`}>{x.tab}</button>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  const [w, setW] = useState(0);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yPhone = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const yGlow = useTransform(scrollYProgress, [0, 1], [0, -120]);
  useEffect(() => { if (reduced()) return; const id = setInterval(() => setW((x) => (x + 1) % HERO_WORDS.length), 2400); return () => clearInterval(id); }, []);
  const words = "Relay's best shorts talked to".split(" ");
  return (
    <section id="top" ref={ref} className="relative overflow-hidden px-5 pb-20 pt-36 sm:px-8 sm:pt-40 lg:pb-28">
      <motion.div style={{ y: yGlow }} aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-40 -top-32 h-[520px] w-[520px] rounded-full bg-lime/15 blur-[130px]" />
        <div className="grain absolute inset-0 opacity-60" />
      </motion.div>
      <div className="relative mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="text-[15px] text-mute">A dream-job application to Filmhub, made by Dhruv</motion.p>
          <h1 className="mt-5 leading-[0.98] tracking-[-0.05em] [font-size:clamp(2.5rem,6vw,5.4rem)]">
            {words.map((wd, k) => (
              <motion.span key={k} className="inline-block whitespace-pre" initial={{ opacity: 0, y: 26, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, delay: 0.08 + k * 0.06, ease }}>{wd} </motion.span>
            ))}
            <br />
            <RotatingWord word={HERO_WORDS[w]} />
          </h1>
          <Reveal delay={0.5}>
            <p className="mt-7 max-w-[540px] text-[19px] leading-relaxed text-soft">The newer ones each describe one film, and almost nobody watches them. So I re-cut three Relay trailers the way your best shorts worked: one line for the viewer first, then the best moment. Ready to post.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#shorts" className={`${BTN} cta px-5 py-3 font-display text-[15px] font-bold`}>Watch the cuts <Chev /></a>
              <a href="#numbers" className={`${BTN} border border-white/20 px-5 py-3 text-[16px] hover:bg-white/8`}>See what worked</a>
            </div>
          </Reveal>
        </div>
        <motion.div style={{ y: yPhone }} initial={{ opacity: 0, y: 40, filter: "blur(12px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 1.1, delay: 0.3, ease }}>
          <HeroPhone />
        </motion.div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = YT.trailers.slice(0, 16);
  const row = [...items, ...items];
  return (
    <section aria-label="Trailers on Relay's YouTube channel" className="overflow-hidden border-y border-white/8 bg-char py-14 sm:py-16">
      <Reveal className="mx-auto mb-9 max-w-[1200px] px-5 sm:px-8">
        <p className="max-w-[640px] text-[18px] leading-relaxed text-soft">You already post a trailer for almost every new film. These are the latest on youtube.com/@pickrelay. Every one has a moment worth a short.</p>
      </Reveal>
      <div className="flex w-max gap-5 [animation:ticker_80s_linear_infinite] hover:[animation-play-state:paused]">
        {row.map((v, k) => (
          <a key={k} href={`https://www.youtube.com/watch?v=${v.id}`} className="group w-[250px] shrink-0 sm:w-[290px]">
            <div className="aspect-video overflow-hidden rounded-xl bg-iron"><img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" /></div>
            <p className="mt-3 line-clamp-1 font-display text-[14px] tracking-[-0.01em]">{v.t}</p>
          </a>
        ))}
      </div>
    </section>
  );
}

/* the wow moment: every Relay Short in posting order. Tap one to read its opening line and see its views. */
function Numbers() {
  const list = useMemo(() => [...YT.shorts].reverse(), []);
  const [hov, setHov] = useState(null);
  const [mode, setMode] = useState("date");
  const shown = useMemo(() => (mode === "date" ? list : [...list].sort((a, b) => b.v - a.v)), [mode, list]);
  const mOld = median(list.filter((x) => !x.new).map((x) => x.v));
  const mNew = median(list.filter((x) => x.new).map((x) => x.v));
  const max = Math.log10(Math.max(...list.map((x) => x.v)));
  const cur = hov ?? list.find((x) => x.id === "QGtg76puFW0") ?? list[0];
  return (
    <section id="numbers" className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <h2 className="max-w-[900px] leading-[1.02] tracking-[-0.045em] [font-size:clamp(2rem,4.4vw,3.8rem)]">Your first Shorts sold a feeling. They got about fifty times the views.</h2>
          <p className="mt-5 max-w-[660px] text-[18px] leading-relaxed text-soft">All {list.length} Shorts on Relay&rsquo;s channel, oldest on the left, counted on {YT.checked}. Lime ones are your first 24, which sold Relay and a mood. Grey ones are the newest 16, each about one film. Tap any bar to read it.</p>
        </Reveal>
        <Reveal className="mt-10 rounded-3xl border border-white/8 bg-char p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <p className="text-[15px] text-soft"><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-lime align-middle" />First 24, a feeling: typical <b className="tnum font-display text-white">{Math.round(mOld).toLocaleString()}</b> views</p>
            <p className="text-[15px] text-soft"><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#5a5a5a] align-middle" />Newest 16, one film each: typical <b className="tnum font-display text-white">{Math.round(mNew)}</b> views</p>
            <div className="ml-auto flex gap-1 rounded-full bg-white/8 p-1 text-[13px]" role="group" aria-label="Order the bars">
              {[["date", "In posting order"], ["views", "Most watched first"]].map(([k, t]) => (
                <button key={k} onClick={() => setMode(k)} aria-pressed={mode === k} className={`rounded-full px-3 py-1.5 transition ${mode === k ? "bg-white text-black" : "text-soft hover:text-white"}`}>{t}</button>
              ))}
            </div>
          </div>
          <div className="mt-8 flex h-52 items-end gap-[3px] sm:h-64 sm:gap-[5px]" onMouseLeave={() => setHov(null)}>
            {shown.map((v) => (
              <motion.button layout key={v.id} transition={{ duration: 0.6, ease }} aria-label={`${v.t}: ${v.v} views`} onMouseEnter={() => setHov(v)} onFocus={() => setHov(v)} onClick={() => setHov(v)}
                className="flex-1 rounded-t-[3px]" style={{ height: `${Math.max(3, (Math.log10(Math.max(v.v, 1) + 1) / (max + 0.05)) * 100)}%`, background: v.new ? "#5a5a5a" : "#e0fe01", opacity: cur?.id === v.id ? 1 : 0.55 }} />
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={cur.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.25 }} className="mt-6 flex min-h-[64px] flex-wrap items-baseline gap-x-5 gap-y-1">
              <p className="tnum font-display text-[30px] tracking-[-0.03em] text-white">{cur.v.toLocaleString()}<span className="ml-2 font-sans text-[15px] text-mute">views</span></p>
              <a href={`https://www.youtube.com/shorts/${cur.id}`} className="max-w-[720px] text-[17px] leading-snug text-soft underline-offset-4 hover:underline">&ldquo;{cur.t}&rdquo;</a>
            </motion.div>
          </AnimatePresence>
        </Reveal>
        <Reveal><p className="mt-6 max-w-[760px] text-[15px] leading-relaxed text-mute">The newest {list.filter((x) => x.new).length} Shorts each describe one film. The {list.filter((x) => !x.new).length} before them said things like &ldquo;Tired of watching the same movies?&rdquo; and &ldquo;Couples who scream together stay together.&rdquo; Same channel, same app. The biggest change between them is the opening line.</p></Reveal>
      </div>
    </section>
  );
}

function Copy({ text }) {
  const [ok, setOk] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); }); }}
      className={`${BTN} border border-white/20 px-3 py-1.5 text-[13px] text-soft hover:bg-white hover:text-black`}>{ok ? "Copied" : "Copy"}</button>
  );
}

function Timeline({ s }) {
  const kept = s.kept.reduce((t, [a, b]) => t + b - a, 0);
  return (
    <div>
      <div className="flex items-baseline justify-between text-[14px] text-mute">
        <span>0:00</span><span className="text-soft">Kept <b className="tnum text-white">{Math.round(kept)}s</b> of a <b className="tnum text-white">{fmt(s.srcLen)}</b> trailer</span><span className="tnum">{fmt(s.srcLen)}</span>
      </div>
      <div className="relative mt-2 h-10 overflow-hidden rounded-xl bg-iron">
        {s.kept.map(([a, b], k) => (
          <motion.div key={`${s.id}-${k}`} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, delay: k * 0.05, ease }}
            className="absolute inset-y-0 origin-bottom bg-lime" style={{ left: `${(a / s.srcLen) * 100}%`, width: `max(3px, ${((b - a) / s.srcLen) * 100}%)` }} />
        ))}
      </div>
    </div>
  );
}

function Shorts() {
  const [i, setI] = useState(0);
  const [muted, setMuted] = useState(true);
  const [plat, setPlat] = useState("YouTube Shorts");
  const ref = useRef(null);
  const s = SHORTS[i];
  useEffect(() => { const v = ref.current; if (v) { v.currentTime = 0; v.play?.().catch(() => {}); } }, [i]);
  return (
    <section id="shorts" className="px-3 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto max-w-[1200px] overflow-hidden rounded-[32px] border border-white/8 bg-[radial-gradient(70%_55%_at_100%_0%,rgba(224,254,1,.10),transparent_60%)] px-5 py-12 sm:px-12 sm:py-16">
        <Reveal>
          <h2 className="max-w-[760px] leading-[1.02] tracking-[-0.045em] [font-size:clamp(2rem,4.4vw,3.8rem)]">Three trailers, re-cut.</h2>
          <p className="mt-4 max-w-[600px] text-[18px] leading-relaxed text-soft">Pick one and turn the sound on. Each comes with the line Relay used before, my line, captions for every app, and the file.</p>
        </Reveal>
        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Pick a cut">
          {SHORTS.map((x, k) => (
            <button key={x.id} role="tab" aria-selected={k === i} onClick={() => setI(k)}
              className={`rounded-full px-4 py-2 text-[15px] transition ${k === i ? "bg-lime text-black" : "bg-white/8 text-soft hover:bg-white/15"}`}>{x.tab}</button>
          ))}
        </div>
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[330px_1fr]">
          <div className="relative mx-auto w-[min(80vw,310px)] lg:w-[330px]">
            <div className="phone relative aspect-[9/16] overflow-hidden bg-black">
              <video ref={ref} key={s.file} src={`${M}${s.file}.mp4`} poster={`${M}${s.file}.jpg`} muted={muted} playsInline autoPlay loop preload="metadata" className="h-full w-full object-cover" />
            </div>
            <button onClick={() => setMuted(!muted)} className={`${BTN} absolute bottom-4 right-4 bg-black/75 px-3 py-2 text-[13px] text-white backdrop-blur hover:bg-black`}>{muted ? "Sound on" : "Mute"}</button>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={s.id} initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8, filter: "blur(6px)" }} transition={{ duration: 0.45, ease }} className="space-y-7">
              <div>
                <p className="font-display text-[22px] tracking-[-0.02em]">{s.film}</p>
                <p className="text-[15px] text-mute">{s.kind}</p>
                <p className="mt-4 max-w-[620px] text-[18px] leading-relaxed text-soft">{s.why}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 p-4">
                  <p className="text-[13px] text-mute">Relay&rsquo;s line &middot; <span className="tnum">{s.before.views}</span> views</p>
                  <p className="mt-2 text-[16px] leading-snug text-soft">{s.before.line}</p>
                </div>
                <div className="rounded-2xl bg-lime p-4 text-black">
                  <p className="text-[13px] text-black/60">My line</p>
                  <p className="mt-2 font-display text-[18px] leading-snug tracking-[-0.02em]">{s.after}</p>
                </div>
              </div>
              <Timeline s={s} />
              <div className="rounded-2xl border border-white/10 bg-black/30 p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  {Object.keys(s.copy).map((k) => (
                    <button key={k} onClick={() => setPlat(k)} className={`rounded-full px-3 py-1.5 text-[13px] transition ${plat === k ? "bg-white text-black" : "bg-white/8 text-soft hover:bg-white/15"}`}>{k}</button>
                  ))}
                  <span className="ml-auto"><Copy text={s.copy[plat]} /></span>
                </div>
                <p className="mt-4 whitespace-pre-line text-[16px] leading-relaxed">{s.copy[plat]}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href={`${M}${s.file}.mp4`} download className={`${BTN} cta px-5 py-3 font-display text-[15px] font-bold`}>Download the video</a>
                <a href={`https://www.youtube.com/watch?v=${s.yt}`} className={`${BTN} border border-white/20 px-5 py-3 text-[15px] hover:bg-white/8`}>See the original trailer</a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Plan() {
  return (
    <section id="plan" className="px-5 pb-20 sm:px-8 sm:pb-28">
      <div className="mx-auto max-w-[1200px]">
        <Reveal><h2 className="max-w-[820px] leading-[1.02] tracking-[-0.045em] [font-size:clamp(2rem,4.4vw,3.8rem)]">How I&rsquo;d grow Relay from week one.</h2></Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {PLAN.map(([h, p], k) => (
            <Reveal key={h} delay={k * 0.06} className="rounded-3xl border border-white/8 bg-char p-6 sm:p-7">
              <p className="tnum text-[14px] text-lime">Step {k + 1}</p>
              <p className="mt-3 font-display text-[21px] tracking-[-0.02em]">{h}</p>
              <p className="mt-2 text-[16px] leading-relaxed text-soft">{p}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Me() {
  return (
    <section id="me" className="px-3 pb-16 sm:px-6 sm:pb-24">
      <div className="mx-auto max-w-[1200px] overflow-hidden rounded-[32px] bg-lime px-5 py-14 text-black sm:px-12 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <p className="text-[15px] text-black/60">My dream job at Filmhub</p>
            <h2 className="mt-3 leading-[1.02] tracking-[-0.05em] [font-size:clamp(2.1rem,4.4vw,3.7rem)]">Cut, test and post Relay&rsquo;s shorts every day.</h2>
            <p className="mt-5 max-w-[520px] text-[18px] leading-relaxed text-black/70">I&rsquo;m Dhruv, 20, from Mumbai. I edit my own videos, and I build a page like this for each company I&rsquo;d love to work with. Remote, and I can join immediately.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={JOB} className={`${BTN} bg-black px-5 py-3 text-[16px] text-white hover:bg-white hover:text-black`}>The dream job post <Chev /></a>
              <a href="https://dhruvpaleja.vercel.app" className={`${BTN} border border-black/25 px-5 py-3 text-[16px] hover:bg-black/5`}>My work</a>
              <a href="https://www.linkedin.com/in/dhruvpaleja" className={`${BTN} border border-black/25 px-5 py-3 text-[16px] hover:bg-black/5`}>LinkedIn</a>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="space-y-3">
            {[
              ["I know how to find the moment", "From age 15 I was Head of Communications at Go Shoonya and did 600+ interviews. Finding the line people will repeat is most of that job."],
              ["I can build the boring parts too", "5 years with TypeScript, React, Node and Python. I co-founded Soul Yatri and built its backend, including an AI calling agent. The app is used by 5,000 astrologers."],
              ["I test and keep what works", "2 years of SEO and hands-on Meta and Google ads, so I'm used to running two versions and keeping the winner."],
            ].map(([h, p]) => (
              <div key={h} className="rounded-2xl border border-black/10 bg-black/[.05] p-4 sm:p-5">
                <p className="font-display text-[16px] tracking-[-0.01em]">{h}</p>
                <p className="mt-1 text-[15px] leading-snug text-black/65">{p}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  useSmoothScroll();
  return (
    <>
      <ConceptStrip />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Numbers />
        <Shorts />
        <Plan />
        <Me />
      </main>
      <footer className="px-5 pb-10 text-center text-[13px] leading-relaxed text-mute sm:px-8">
        Unsolicited concept by Dhruv Paleja, not affiliated with Filmhub or Relay. The trailers, thumbnails and films belong to their owners and Relay, taken from youtube.com/@pickrelay for this review; the edits are mine. View counts read on {YT.checked}. Nothing here has been posted anywhere.
      </footer>
    </>
  );
}
