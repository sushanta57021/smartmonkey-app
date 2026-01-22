import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BatteryFull,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Flame,
  Heart,
  Home,
  Info,
  Lock,
  Music,
  Pencil,
  Printer,
  Rocket,
  Shapes,
  Signal,
  Sparkles,
  Timer,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { jsPDF } from "jspdf";

/**
 * KS1 Daily Lesson — Demo (CodeSandbox friendly)
 *
 * Updated per attached UI:
 * - Intro + Setup (login) screen in a slide-up style
 * - Home screen styled like “Today” tab (mission header + streak pill)
 * - Keeps 6 post-it tiles, post-it design, and Done/tick behaviour
 */

const CHEER_RHYME = `Twinkle, twinkle, little star,\nHow I wonder what you are!\nUp above the world so high,\nLike a diamond in the sky.`;

// Put your hosted JSON URL here, or set it inside Settings.
const DEFAULT_CONTENT_URL = "";

const STORAGE = {
  contentUrl: "dl_content_url_v1",
  cachePrefix: "dl_content_cache_v1", // dl_content_cache_v1::<YYYY-MM-DD>
  onboardingSeen: "dl_onboarding_seen_v1",
  user: "dl_demo_user_v1",
};

const CSS = `
:root{
  --text:#0b1222;
  --muted: rgba(11,18,34,.62);
  --muted2: rgba(11,18,34,.48);
  --accent1:#7c3aed;
  --accent2:#ec4899;
  --good:#16a34a;

  --shadowSm: 0 10px 22px rgba(15,23,42,.10);
  --shadowMd: 0 18px 40px rgba(15,23,42,.14);
  --shadowGlow: 0 24px 70px rgba(15,23,42,.18);

  --topPad: 122px;
  --bottomPad: 114px;
}
*{box-sizing:border-box; -webkit-tap-highlight-color: transparent}
html,body,#root{height:100%}
body{
  margin:0;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial;
  color:var(--text);
  background: linear-gradient(135deg, #FFDEE9 0%, #B5FFFC 100%);
}
button{font:inherit}
.small{font-size:12px}
.xsmall{font-size:11px}
.muted{color:var(--muted)}
.muted2{color:var(--muted2)}
.tabnums{font-variant-numeric: tabular-nums}

.shell{min-height:100%; display:flex; align-items:center; justify-content:center; padding:16px;}
.phone{
  position:relative;
  width:min(440px, 100%);
  height:calc(100vh - 32px);
  max-height:900px;
  background: rgba(255, 255, 255, 0.55);
  backdrop-filter: blur(24px);
  overflow:hidden;
  display:flex;
  flex-direction:column;
  border-radius: 40px;
  border: 1px solid rgba(255,255,255,.75);
  box-shadow: var(--shadowGlow);
}

.notch{
  pointer-events:none;
  position:absolute;
  top:0;
  left:50%;
  transform:translateX(-50%);
  width: 150px;
  height: 30px;
  background: rgba(0,0,0,.22);
  border-radius: 0 0 20px 20px;
  z-index: 40;
}

/* Header like attached (Today tab) */
.topFixed{position:absolute; left:0; right:0; top:0; z-index:30; padding-top: env(safe-area-inset-top);}
.appbar{
  position:relative;
  width:100%;
  height: 108px;
  background: rgba(255,255,255,.82);
  backdrop-filter: blur(16px);
  padding: 42px 18px 12px;
  z-index: 30;
  border-bottom: 1px solid rgba(15,23,42,.06);
}
.headerRow{display:flex; justify-content:space-between; align-items:flex-start; gap:12px;}
.dateLine{font-size:12px; font-weight:900; color: var(--muted); letter-spacing:.06em;}
.hello{font-weight:950; font-size:22px; margin-top:2px;}
.streakPill{
  background:#fff;
  padding: 8px 12px;
  border-radius: 14px;
  display:flex;
  align-items:center;
  gap:6px;
  box-shadow: 0 10px 18px rgba(15,23,42,.08);
  border: 1px solid rgba(15,23,42,.06);
}
.streakText{font-size:12px; font-weight:950; color:#ef4444; letter-spacing:.04em;}

.actionRow{display:flex; justify-content:flex-end; gap:10px; margin-top:10px;}
.iconBtn{
  width:40px; height:40px;
  border-radius:16px;
  border:1px solid rgba(15,23,42,.08);
  background: rgba(255,255,255,.70);
  display:grid; place-items:center;
  color: rgba(11,18,34,.92);
  box-shadow: 0 10px 18px rgba(15,23,42,.10);
  transition: transform .14s ease, filter .14s ease, background .14s ease;
}
.iconBtn:hover{background: rgba(255,255,255,.82)}
.iconBtn:active{transform: scale(.96)}

.scroll{position:absolute; inset:0; padding-top: var(--topPad);}
.scrollInner{height:100%; overflow:auto; padding: 12px 16px var(--bottomPad); -webkit-overflow-scrolling: touch;}
.section{display:flex; flex-direction:column; gap:22px;}

/* Intro + Setup (attached-like) */
.setupBase{
  position:absolute;
  inset:0;
  background:#fff;
  z-index: 1000;
  padding: 40px 24px;
  display:flex;
  flex-direction:column;
  justify-content:center;
}
.setupTitle{font-size:28px; font-weight:950; text-align:center; margin:0 0 10px;}
.setupSub{font-size:14px; color: var(--muted); text-align:center; margin:0 0 28px;}

.field{
  width:100%;
  padding: 18px;
  border-radius: 16px;
  border: 2px solid #f1f5f9;
  margin-bottom: 14px;
  font-size: 16px;
  outline:none;
}

.seg{display:flex; gap:8px; padding:6px; border-radius:999px; border:1px solid rgba(15,23,42,.08); background: rgba(248,250,252,1);}
.segBtn{flex:1; border:0; height:38px; border-radius:999px; background:transparent; color: rgba(11,18,34,.70); font-weight:950; font-size:12px; transition: transform .14s ease, background .14s ease;}
.segBtn:active{transform: scale(.98)}
.segBtn.active{background: linear-gradient(90deg, rgba(124,58,237,.14), rgba(236,72,153,.14)); border:1px solid rgba(124,58,237,.16); box-shadow: 0 10px 18px rgba(15,23,42,.10); color: rgba(11,18,34,.92);}

.primaryBtn{width:100%; border:0; padding:18px; border-radius:20px; background: linear-gradient(135deg, var(--accent1), var(--accent2)); color:#fff; font-weight:950; font-size:16px; cursor:pointer; box-shadow: 0 16px 28px rgba(236,72,153,.18); transition: transform .14s ease;}
.primaryBtn:active{transform: scale(.985)}
.primaryBtn:disabled{opacity:.55; cursor:not-allowed}

.introPanel{
  position:absolute;
  inset:0;
  z-index: 1100;
  background:#fff;
  padding: 40px 24px;
  display:flex;
  flex-direction:column;
  justify-content:flex-end;
  transition: transform .42s cubic-bezier(.2,.8,.2,1);
}
.introPanel.hidden{transform: translateY(100%);}
.introHero{margin-bottom:auto; padding-top: 60px;}
.introH1{font-size:36px; line-height:1.08; margin:0 0 10px; font-weight:950;}
.introP{font-size:16px; color:var(--muted); line-height:1.5; margin:0;}
.benefitCard{display:flex; align-items:center; gap:16px; margin-bottom: 18px; padding: 16px; background:#f8fafc; border-radius: 20px; border: 1px solid rgba(15,23,42,.05);}
.benefitIcon{width:50px; height:50px; border-radius: 14px; display:grid; place-items:center; flex-shrink:0;}
.benefitTitle{font-weight:950;}
.benefitSub{font-size:13px; color:var(--muted); margin-top:2px; line-height:1.35;}

/* Mission header (Today) */
.missionLabel{font-size:13px; font-weight:950; color: var(--accent1); letter-spacing:.04em;}
.missionTitle{font-size:28px; font-weight:950; line-height:1.08; margin-top:6px;}
.missionMeta{margin-top:10px; display:flex; justify-content:space-between; align-items:baseline; gap:10px;}

/* Status chips (small, optional) */
.todayBadges{display:flex; gap:10px; flex-wrap:wrap; margin-top:10px;}
.badge{
  display:inline-flex;
  align-items:center;
  gap:8px;
  padding:8px 10px;
  border-radius:999px;
  border:1px solid rgba(15,23,42,.08);
  background: rgba(255,255,255,.75);
  box-shadow: 0 10px 18px rgba(15,23,42,.08);
  font-size:12px;
  font-weight:950;
  color: rgba(11,18,34,.86);
}
.badge.good{border-color: rgba(22,163,74,.18);}
.badge.purple{border-color: rgba(124,58,237,.18); background: linear-gradient(90deg, rgba(124,58,237,.10), rgba(236,72,153,.10));}

/* Post-it grid (keep style; match attached layout = 2 columns) */
.postitGrid{display:grid; grid-template-columns: 1fr 1fr; gap:14px;}
.postit{
  --noteA: rgba(255, 237, 213, .98);
  --noteB: rgba(254, 243, 199, .98);
  --ink: rgba(11,18,34,.90);

  position:relative;
  border-radius: 24px;
  border: 1px solid rgba(255,255,255,.80);
  background: linear-gradient(180deg, var(--noteA), var(--noteB));
  padding: 18px;
  min-height: 150px;
  text-align:left;
  box-shadow:
    0 18px 34px rgba(15,23,42,.12),
    0 10px 18px rgba(15,23,42,.08);
  overflow:hidden;
  transform: rotate(var(--rot, 0deg));
  transition: transform .16s ease, filter .16s ease;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
}
.postit:active{transform: rotate(0deg) scale(.96) !important;}
.postit::before{
  content:"";
  position:absolute; inset:0;
  background:
    repeating-linear-gradient(
      180deg,
      rgba(11,18,34,.05) 0px,
      rgba(11,18,34,.05) 1px,
      transparent 1px,
      transparent 14px
    );
  opacity:.20;
  pointer-events:none;
}
.postit::after{
  content:"";
  position:absolute;
  top: -10px;
  left: 50%;
  width: 64px;
  height: 28px;
  transform: translateX(-50%) rotate(-2deg);
  border-radius: 10px;
  background: rgba(255,255,255,.55);
  border: 1px solid rgba(15,23,42,.08);
  box-shadow: 0 10px 18px rgba(15,23,42,.08);
}
.postit:hover{filter: brightness(1.02); transform: rotate(var(--rot,0deg)) translateY(-2px)}
.postit.done{opacity: 0.55; filter: grayscale(.35); transform: rotate(0deg) scale(.98);} 

.postit.k-intro{ --noteA: rgba(219,234,254,.98); --noteB: rgba(191,219,254,.98); color:#1e40af; }
.postit.k-phonics{ --noteA: rgba(254,249,195,.98); --noteB: rgba(254,240,138,.98); color:#854d0e; }
.postit.k-maths{ --noteA: rgba(255,237,213,.98); --noteB: rgba(253,230,138,.98); color:#9a3412; }
.postit.k-fineMotor{ --noteA: rgba(220,252,231,.98); --noteB: rgba(187,247,208,.98); color:#166534; }
.postit.k-story{ --noteA: rgba(243,232,255,.98); --noteB: rgba(233,213,255,.98); color:#6b21a8; }
.postit.k-wrap{ --noteA: rgba(251,207,232,.98); --noteB: rgba(253,186,222,.98); color:#9d174d; }

.postitIn{position:relative; z-index:1; display:flex; flex-direction:column; gap:10px; height:100%;}
.postitTop{display:flex; justify-content:space-between; gap:10px; align-items:flex-start;}
.postitIcon{width:44px; height:44px; border-radius:18px; display:grid; place-items:center; background: rgba(255,255,255,.72); border:1px solid rgba(15,23,42,.10); box-shadow: 0 10px 18px rgba(15,23,42,.10);} 
.postitTitle{font-size:17px; font-weight:950; letter-spacing:-0.1px;}
.postitMeta{font-size:12px; font-weight:900; opacity:.55; margin-top:auto;}
.statusChip{display:inline-flex; align-items:center; gap:6px; padding:6px 8px; border-radius:999px; font-size:11px; font-weight:950; background: rgba(255,255,255,.82); border:1px solid rgba(15,23,42,.08); box-shadow: 0 10px 18px rgba(15,23,42,.08);} 

/* Bottom tabs */
.bottomTabs{position:absolute; left:14px; right:14px; bottom: calc(14px + env(safe-area-inset-bottom)); z-index:40; border-radius:22px; border:1px solid rgba(255,255,255,.78); background: rgba(255,255,255,.72); backdrop-filter: blur(14px); box-shadow: var(--shadowMd); padding:10px; display:flex; gap:10px;}
.tabBtn{flex:1; border:1px solid rgba(15,23,42,.06); background: rgba(255,255,255,.75); border-radius:18px; height:46px; display:flex; align-items:center; justify-content:center; gap:10px; font-weight:950; color: rgba(11,18,34,.80); box-shadow: 0 10px 18px rgba(15,23,42,.08); transition: transform .14s ease;}
.tabBtn:active{transform: scale(.99)}
.tabBtn.active{color: rgba(11,18,34,.92); border-color: rgba(124,58,237,.18); background: linear-gradient(90deg, rgba(124,58,237,.12), rgba(236,72,153,.12));}

/* Modal */
.modalWrap{position:fixed; inset:0; z-index:60; display:grid; place-items:center; padding:18px;}
.modalBackdrop{position:absolute; inset:0; z-index:0; background: rgba(15,23,42,.30); backdrop-filter: blur(4px);} 
.modalCard{position:relative; z-index:1; width:min(520px, calc(100vw - 36px)); max-height:min(740px, calc(100vh - 110px)); border-radius:32px; border:1px solid rgba(255,255,255,.80); background: rgba(255,255,255,.78); box-shadow: 0 22px 80px rgba(15,23,42,.22); overflow:hidden; transform: translateY(0); animation: popIn .18s ease both;}
@keyframes popIn{from{transform: translateY(14px) scale(.985); opacity:0} to{transform: translateY(0) scale(1); opacity:1}}
.modalPad{padding:14px; height:100%; display:flex; flex-direction:column;}
.modalTop{display:flex; justify-content:space-between; gap:12px; align-items:flex-start;}
.modalTitle{font-size:18px; font-weight:950; letter-spacing:-.2px;}
.modalSub{font-size:12px; color: var(--muted); margin-top:4px;}
.modalClose{width:36px; height:36px; border-radius:14px; border:1px solid rgba(15,23,42,.08); background: rgba(255,255,255,.78); display:grid; place-items:center; transition: transform .14s ease;}
.modalClose:active{transform: scale(.96)}

/* Post-it sheet inside modal */
.noteSheet{
  border-radius: 22px;
  border: 1px solid rgba(15,23,42,.10);
  background: linear-gradient(180deg, rgba(255,247,237,.98), rgba(254,243,199,.98));
  box-shadow: 0 18px 34px rgba(15,23,42,.14);
  padding: 12px;
  position:relative;
  overflow:hidden;
}
.noteSheet::before{
  content:"";
  position:absolute; inset:0;
  background:
    repeating-linear-gradient(
      180deg,
      rgba(11,18,34,.05) 0px,
      rgba(11,18,34,.05) 1px,
      transparent 1px,
      transparent 14px
    );
  opacity:.18;
  pointer-events:none;
}
.noteSheet::after{
  content:"";
  position:absolute;
  top:-10px; left: 18px;
  width: 86px; height: 28px;
  transform: rotate(-4deg);
  border-radius: 10px;
  background: rgba(255,255,255,.55);
  border: 1px solid rgba(15,23,42,.08);
  box-shadow: 0 10px 18px rgba(15,23,42,.08);
}
.noteSheetIn{position:relative; z-index:1;}

.block{border-radius:18px; border:1px solid rgba(15,23,42,.08); background: rgba(255,255,255,.82); padding:12px; box-shadow: 0 10px 18px rgba(15,23,42,.08);} 
.blockTitle{font-size:12px; font-weight:950; color: rgba(11,18,34,.80);} 
.steps{margin-top:10px; display:flex; flex-direction:column; gap:10px;} 
.step{display:flex; gap:10px;} 
.stepNum{width:22px; height:22px; border-radius:999px; border:1px solid rgba(15,23,42,.08); background: rgba(255,255,255,.85); display:grid; place-items:center; font-size:11px; color: rgba(11,18,34,.72); flex:0 0 auto; margin-top:1px; font-weight:950;} 
.stepText{font-size:14px; color: rgba(11,18,34,.88); line-height:1.45;} 
.script{border-radius:18px; border:1px solid rgba(124,58,237,.14); padding:12px; background: linear-gradient(135deg, rgba(124,58,237,.10), rgba(236,72,153,.10)); box-shadow: 0 12px 20px rgba(15,23,42,.10);} 

/* Bottom sheet */
.sheetWrap{position:fixed; inset:0; z-index:70;}
.sheetBackdrop{position:absolute; inset:0; background: rgba(15,23,42,.30);}
.sheet{position:absolute; left:0; right:0; bottom:0; padding: 0 14px calc(14px + env(safe-area-inset-bottom));}
.sheetCard{border-radius:32px; border:1px solid rgba(255,255,255,.80); background: rgba(255,255,255,.78); backdrop-filter: blur(18px); overflow:hidden; box-shadow: 0 22px 80px rgba(15,23,42,.20); transform: translateY(var(--y, 520px)); transition: transform .22s cubic-bezier(.2,.8,.2,1);} 
.sheetInner{padding: 12px 14px 14px;}
.grabber{height:4px; width:46px; border-radius:999px; background: rgba(15,23,42,.18); margin: 2px auto 10px;}
.sheetTop{display:flex; justify-content:space-between; gap:12px; align-items:flex-start;}
.sheetTitle{font-size:14px; font-weight:950;}
.sheetTip{font-size:12px; color: var(--muted); margin-top:4px;}
.closeBtn{width:36px; height:36px; border-radius:14px; border:1px solid rgba(15,23,42,.08); background: rgba(255,255,255,.75); display:grid; place-items:center; color: rgba(11,18,34,.85); transition: transform .14s ease;}
.closeBtn:active{transform: scale(.96)}
.sheetBody{margin-top:12px; max-height:62vh; overflow:auto; padding-right:4px;}
.rowBtn{width:100%; text-align:left; border-radius:18px; border:1px solid rgba(15,23,42,.08); background: rgba(255,255,255,.72); padding:12px; color: var(--text); box-shadow: 0 10px 18px rgba(15,23,42,.08); transition: transform .14s ease, filter .14s ease;}
.rowBtn:hover{filter: brightness(1.02)}
.rowBtn:active{transform: scale(.985)}
.rowBtn.emph{border-color: rgba(124,58,237,.16); background: rgba(255,255,255,.82);} 
.rowTop{display:flex; gap:10px; align-items:flex-start;} 
.rowIcon{width:34px; height:34px; border-radius:14px; border:1px solid rgba(15,23,42,.08); background: rgba(255,255,255,.80); display:grid; place-items:center;} 
.rowTitle{font-size:13px; font-weight:950;} 
.rowSub{font-size:12px; color: var(--muted); margin-top:3px; line-height:1.35;} 

/* Mobile: remove phone border */
@media (max-width: 520px){
  :root{ --topPad: calc(116px + env(safe-area-inset-top)); --bottomPad: calc(104px + env(safe-area-inset-bottom)); }
  .shell{padding:0; align-items:stretch; justify-content:stretch;}
  .phone{width:100%; height:100vh; max-height:none; border-radius:0; border:0; box-shadow:none;}
  .notch{display:none;}
  .scrollInner{padding: 12px 16px var(--bottomPad);}
  .bottomTabs{left:12px; right:12px; bottom: calc(12px + env(safe-area-inset-bottom));}
}
`;

function fireHaptic(ms = 10) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator)
      navigator.vibrate(ms);
  } catch {
    // ignore
  }
}

function formatDateUK(d: Date) {
  return d
    .toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "short",
    })
    .toUpperCase();
}

function monthLabelUK(d: Date) {
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

function toISODate(d: Date) {
  const x = new Date(d);
  x.setHours(12, 0, 0, 0);
  return x.toISOString().slice(0, 10);
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function safeParseJSON(text: string) {
  try {
    return { ok: true as const, value: JSON.parse(text) };
  } catch {
    return { ok: false as const, error: "Invalid JSON" };
  }
}

function loadContentUrl() {
  try {
    const saved = localStorage.getItem(STORAGE.contentUrl);
    return (saved ?? "").trim() || DEFAULT_CONTENT_URL;
  } catch {
    return DEFAULT_CONTENT_URL;
  }
}

function saveContentUrl(url: string) {
  try {
    localStorage.setItem(STORAGE.contentUrl, url.trim());
  } catch {
    // ignore
  }
}

function cacheKeyForDate(isoDate: string) {
  return `${STORAGE.cachePrefix}::${isoDate}`;
}

function saveCache(isoDate: string, payload: any) {
  try {
    localStorage.setItem(
      cacheKeyForDate(isoDate),
      JSON.stringify({ cachedAt: new Date().toISOString(), payload })
    );
  } catch {
    // ignore
  }
}

function loadCache(isoDate: string) {
  try {
    const raw = localStorage.getItem(cacheKeyForDate(isoDate));
    if (!raw) return null;
    const parsed = safeParseJSON(raw);
    if (!parsed.ok) return null;
    if (!parsed.value?.payload?.lessons) return null;
    return parsed.value;
  } catch {
    return null;
  }
}

type YearGroup = "Reception" | "Year 1" | "Year 2";

type LessonCardKind =
  | "intro"
  | "phonics"
  | "maths"
  | "fineMotor"
  | "story"
  | "wrap";

type LessonCard = {
  id: string;
  kind: LessonCardKind;
  title: string;
  minutes: number;
  steps: string[];
  sayThis?: string;
  icon: React.ReactNode;
};

type Lesson = {
  theme: string;
  totalMinutes: number;
  cards: LessonCard[];
};

function iconForKind(kind: LessonCardKind) {
  switch (kind) {
    case "intro":
      return <Sparkles size={26} />;
    case "phonics":
      return <BookOpen size={26} />;
    case "maths":
      return <Shapes size={26} />;
    case "fineMotor":
      return <Pencil size={26} />;
    case "story":
      return <Heart size={26} />;
    case "wrap":
      return <CheckCircle2 size={26} />;
    default:
      return <Sparkles size={26} />;
  }
}

function validateRemoteLesson(lesson: any) {
  if (!lesson || typeof lesson !== "object") return "Lesson is missing.";
  if (typeof lesson.theme !== "string" || !lesson.theme.trim())
    return "Lesson theme is missing.";
  if (!Array.isArray(lesson.cards)) return "Lesson cards missing.";
  if (lesson.cards.length !== 6) return "Lesson must have exactly 6 cards.";

  const kinds: LessonCardKind[] = [
    "intro",
    "phonics",
    "maths",
    "fineMotor",
    "story",
    "wrap",
  ];
  for (const c of lesson.cards) {
    if (!c.id || typeof c.id !== "string") return "Card id missing.";
    if (!kinds.includes(c.kind)) return `Card kind invalid: ${String(c.kind)}`;
    if (typeof c.title !== "string" || !c.title.trim())
      return "Card title missing.";
    if (typeof c.minutes !== "number" || c.minutes < 0 || c.minutes > 20)
      return "Card minutes invalid.";
    if (!Array.isArray(c.steps)) return "Card steps invalid.";
  }
  return null;
}

function hydrateRemoteLesson(remote: any): Lesson {
  return {
    theme: remote.theme,
    totalMinutes: remote.totalMinutes,
    cards: remote.cards.map((c: any) => ({
      id: c.id,
      kind: c.kind,
      title: c.title,
      minutes: c.minutes,
      steps: Array.isArray(c.steps) ? c.steps : [],
      sayThis: c.sayThis,
      icon: iconForKind(c.kind),
    })),
  };
}

function buildFallbackLessonForYearGroup(
  yearGroup: YearGroup,
  childName: string
): Lesson {
  const name = (childName || "").trim() || "your child";

  if (yearGroup === "Year 1") {
    return {
      theme: "Reading + Adding",
      totalMinutes: 20,
      cards: [
        {
          id: "intro",
          kind: "intro",
          title: "Morning Stretch",
          minutes: 2,
          icon: iconForKind("intro"),
          sayThis: `We’ll do 6 tiny cards, ${name}. Then we’re done!`,
          steps: [
            "Do 3 stretches.",
            "Take 3 slow breaths.",
            "Choose your ‘learning voice’.",
          ],
        },
        {
          id: "phonics",
          kind: "phonics",
          title: "The 'A' Sound",
          minutes: 5,
          icon: iconForKind("phonics"),
          sayThis: "Touch each sound, then blend.",
          steps: ["a-t → at", "c-a-t → cat", "s-a-t → sat"],
        },
        {
          id: "maths",
          kind: "maths",
          title: "Add within 10",
          minutes: 5,
          icon: iconForKind("maths"),
          sayThis: "Count on from the bigger number.",
          steps: ["6+2: 6… 7,8", "7+1, 5+3", "Quick-fire game"],
        },
        {
          id: "fineMotor",
          kind: "fineMotor",
          title: "Handwriting",
          minutes: 3,
          icon: iconForKind("fineMotor"),
          steps: ["l, t, b", "Circle the neatest", "Write name once"],
        },
        {
          id: "story",
          kind: "story",
          title: "Share a Tale",
          minutes: 3,
          icon: iconForKind("story"),
          steps: ["Pick a picture page", "Who? Where?", "What next?"],
        },
        {
          id: "wrap",
          kind: "wrap",
          title: "Wrap-up",
          minutes: 2,
          icon: iconForKind("wrap"),
          steps: ["High five", "Praise effort", "Choose tomorrow’s time"],
        },
      ],
    };
  }

  if (yearGroup === "Year 2") {
    return {
      theme: "Spelling + Times Tables",
      totalMinutes: 20,
      cards: [
        {
          id: "intro",
          kind: "intro",
          title: "Focus Warm-up",
          minutes: 2,
          icon: iconForKind("intro"),
          steps: ["3 stretches", "3 breaths", "Set a 20m timer"],
        },
        {
          id: "phonics",
          kind: "phonics",
          title: "Spelling practice",
          minutes: 5,
          icon: iconForKind("phonics"),
          steps: [
            "Look–cover–write–check",
            "because / children / people",
            "Circle tricky bit",
          ],
        },
        {
          id: "maths",
          kind: "maths",
          title: "2s or 5s",
          minutes: 5,
          icon: iconForKind("maths"),
          steps: ["Count in 2s to 20", "Count in 5s to 50", "Next-number game"],
        },
        {
          id: "fineMotor",
          kind: "fineMotor",
          title: "Neat sentence",
          minutes: 3,
          icon: iconForKind("fineMotor"),
          steps: [
            "Write 1 neat sentence",
            "Underline favourite word",
            "Fix 1 unclear letter",
          ],
        },
        {
          id: "story",
          kind: "story",
          title: "3 questions",
          minutes: 3,
          icon: iconForKind("story"),
          steps: ["What happened?", "Why?", "What next?"],
        },
        {
          id: "wrap",
          kind: "wrap",
          title: "Wrap-up",
          minutes: 2,
          icon: iconForKind("wrap"),
          steps: ["High five", "Praise effort", "Plan tomorrow"],
        },
      ],
    };
  }

  // Reception
  return {
    theme: "Shapes & Sounds",
    totalMinutes: 20,
    cards: [
      {
        id: "intro",
        kind: "intro",
        title: "Morning Stretch",
        minutes: 2,
        icon: iconForKind("intro"),
        sayThis: `Quick 20-minute mini-lesson, ${name}.`,
        steps: [
          "3 stretches",
          "Pick a learning voice",
          "‘Little bits then done!’",
        ],
      },
      {
        id: "phonics",
        kind: "phonics",
        title: "The 'A' Sound",
        minutes: 5,
        icon: iconForKind("phonics"),
        steps: ["Say /a/", "Find 2 things with /a/", "Try: cat, hat, bag"],
      },
      {
        id: "maths",
        kind: "maths",
        title: "Square Hunt",
        minutes: 5,
        icon: iconForKind("maths"),
        steps: ["Find 3 squares", "Count their sides", "Draw 1 square"],
      },
      {
        id: "fineMotor",
        kind: "fineMotor",
        title: "Finger Paint",
        minutes: 5,
        icon: iconForKind("fineMotor"),
        steps: ["Draw zig-zag", "Draw circles", "Trace first letter"],
      },
      {
        id: "story",
        kind: "story",
        title: "Share a Tale",
        minutes: 3,
        icon: iconForKind("story"),
        steps: ["Pick a picture page", "What can you see?", "What next?"],
      },
      {
        id: "wrap",
        kind: "wrap",
        title: "Wrap-up + tiny win",
        minutes: 0,
        icon: iconForKind("wrap"),
        steps: ["High five", "One specific praise", "Play time"],
      },
    ],
  };
}

function downloadLessonPDF(
  lesson: Lesson,
  parentName: string,
  childName: string,
  yearGroup: YearGroup
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const line = 16;
  let y = margin;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(`${yearGroup} Daily Lesson — ${lesson.theme}`, margin, y);
  y += line * 2;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`Parent: ${(parentName || "Parent").trim()}`, margin, y);
  y += line;
  doc.text(`Child: ${(childName || "Your child").trim()}`, margin, y);
  y += line;
  doc.text(`Total time: ~${lesson.totalMinutes} mins`, margin, y);
  y += line * 1.5;

  doc.setDrawColor(230);
  doc.line(margin, y, 595 - margin, y);
  y += line * 1.5;

  const wrap = (text: string, maxWidth = 595 - margin * 2) =>
    doc.splitTextToSize(text, maxWidth);

  lesson.cards.forEach((c, idx) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(`${idx + 1}. ${c.title} (${c.minutes} mins)`, margin, y);
    y += line * 1.2;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    if (c.sayThis) {
      doc.setFont("helvetica", "italic");
      const lines = wrap(`Parent script: “${c.sayThis}”`);
      doc.text(lines, margin, y);
      y += line * lines.length;
      doc.setFont("helvetica", "normal");
      y += line * 0.5;
    }

    doc.setFont("helvetica", "bold");
    doc.text("Steps:", margin, y);
    y += line;
    doc.setFont("helvetica", "normal");

    for (const s of c.steps) {
      const lines = wrap(`• ${s}`);
      doc.text(lines, margin, y);
      y += line * lines.length;
      if (y > 760) {
        doc.addPage();
        y = margin;
      }
    }

    y += line;
    if (y > 760) {
      doc.addPage();
      y = margin;
    }
  });

  doc.save("daily-lesson.pdf");
}

function ActionRow({ icon, title, subtitle, emphasis, onPress }: any) {
  return (
    <button
      type="button"
      onClick={() => {
        fireHaptic(12);
        onPress();
      }}
      className={`rowBtn ${emphasis ? "emph" : ""}`}
    >
      <div className="rowTop">
        <div className="rowIcon">{icon}</div>
        <div style={{ minWidth: 0 }}>
          <div className="rowTitle">{title}</div>
          {subtitle && <div className="rowSub">{subtitle}</div>}
        </div>
      </div>
    </button>
  );
}

function BottomSheet({
  open,
  kind,
  preferredAction,
  title,
  onClose,
  children,
}: any) {
  const [y, setY] = useState(520);
  const dragging = useRef(false);
  const startY = useRef(0);
  const baseY = useRef(0);

  useEffect(() => {
    if (!open || kind === "none") return;
    setY(520);
    const id = window.requestAnimationFrame(() => setY(0));
    return () => window.cancelAnimationFrame(id);
  }, [open, kind]);

  const close = () => {
    fireHaptic(8);
    setY(520);
    window.setTimeout(() => onClose(), 160);
  };

  const onPointerDown = (e: any) => {
    dragging.current = true;
    startY.current = e.clientY;
    baseY.current = y;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: any) => {
    if (!dragging.current) return;
    const dy = e.clientY - startY.current;
    const next = Math.max(0, baseY.current + dy);
    setY(next);
  };

  const onPointerUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    if (y > 120) close();
    else setY(0);
  };

  if (!open || kind === "none") return null;

  return (
    <div className="sheetWrap" role="dialog" aria-modal="true">
      <button
        type="button"
        className="sheetBackdrop"
        aria-label="Close"
        onClick={close}
      />
      <div className="sheet">
        <div
          className="sheetCard"
          // @ts-ignore
          style={{ "--y": `${y}px` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="sheetInner">
            <div className="grabber" />
            <div className="sheetTop">
              <div style={{ minWidth: 0 }}>
                <div className="sheetTitle">{title}</div>
                {preferredAction && kind === "actions" && (
                  <div className="sheetTip">
                    {preferredAction === "pdf"
                      ? "Tip: download the printable in one tap."
                      : "Tip: printing works best from desktop browsers."}
                  </div>
                )}
              </div>
              <button
                className="closeBtn"
                type="button"
                onClick={close}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="sheetBody">{children}</div>
            <button
              type="button"
              onClick={close}
              className="rowBtn"
              style={{ marginTop: 12, textAlign: "center", fontWeight: 950 }}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // login + intro
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [setupMode, setSetupMode] = useState(false); // false = show intro overlay

  const [parentName, setParentName] = useState("Priya");
  const [childNameDraft, setChildNameDraft] = useState("Aanya");
  const [yearGroupDraft, setYearGroupDraft] = useState<YearGroup>("Reception");

  // content
  const [contentUrl, setContentUrl] = useState(() => loadContentUrl());
  const [contentUrlDraft, setContentUrlDraft] = useState(() =>
    loadContentUrl()
  );
  const [contentRefreshing, setContentRefreshing] = useState(false);

  // kids
  const [profiles, setProfiles] = useState<
    { id: string; name: string; yearGroup: YearGroup }[]
  >([
    { id: "c1", name: "Aanya", yearGroup: "Reception" },
    { id: "c2", name: "Sibling", yearGroup: "Year 1" },
  ]);
  const [activeChildId, setActiveChildId] = useState("c1");

  const activeChild = useMemo(
    () => profiles.find((p) => p.id === activeChildId) || profiles[0],
    [profiles, activeChildId]
  );

  const [tab, setTab] = useState<"home" | "calendar" | "kids">("home");

  const [activeTileIndex, setActiveTileIndex] = useState<number | null>(null);
  const [completedByChild, setCompletedByChild] = useState<
    Record<string, string[]>
  >({ c1: [], c2: [] });

  // demo streak/progress values
  const [streakByChild] = useState<Record<string, number>>({ c1: 3, c2: 2 });

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetKind, setSheetKind] = useState<"none" | "actions" | "settings">(
    "none"
  );
  const [preferredAction, setPreferredAction] = useState<
    "pdf" | "print" | null
  >(null);

  const [showCheer, setShowCheer] = useState(false);
  const cheerShownRef = useRef<Record<string, boolean>>({});

  const today = useMemo(() => {
    const t = new Date();
    t.setHours(12, 0, 0, 0);
    return t;
  }, []);
  const todayISO = useMemo(() => toISODate(today), [today]);

  const [lessonState, setLessonState] = useState<{
    lesson: Lesson;
    source: any;
    loading: boolean;
    error: string | null;
  }>(() => ({
    lesson: buildFallbackLessonForYearGroup(
      activeChild.yearGroup,
      activeChild.name
    ),
    source: { kind: "fallback", reason: "Initial" },
    loading: false,
    error: null,
  }));

  const lesson = lessonState.lesson;
  const tiles = lesson.cards;

  const completedSet = useMemo(
    () => new Set(completedByChild[activeChild.id] || []),
    [completedByChild, activeChild.id]
  );
  const tileDoneCount = useMemo(
    () => tiles.filter((t) => completedSet.has(t.id)).length,
    [tiles, completedSet]
  );

  // Persist user for convenience
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE.user);
      if (!raw) return;
      const parsed = safeParseJSON(raw);
      if (!parsed.ok) return;
      const u = parsed.value;
      if (u?.parentName && Array.isArray(u?.profiles) && u?.activeChildId) {
        setParentName(u.parentName);
        setProfiles(u.profiles);
        setActiveChildId(u.activeChildId);
        setIsLoggedIn(true);
        setSetupMode(true);
      }
      if (u?.completedByChild) setCompletedByChild(u.completedByChild);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn) return;
    try {
      localStorage.setItem(
        STORAGE.user,
        JSON.stringify({
          parentName,
          profiles,
          activeChildId,
          completedByChild,
        })
      );
    } catch {
      // ignore
    }
  }, [isLoggedIn, parentName, profiles, activeChildId, completedByChild]);

  async function fetchRemoteLessonsOnce() {
    const url = (contentUrl || "").trim();
    if (!url) {
      setLessonState({
        lesson: buildFallbackLessonForYearGroup(
          activeChild.yearGroup,
          activeChild.name
        ),
        source: { kind: "fallback", reason: "No content URL set" },
        loading: false,
        error: null,
      });
      return;
    }

    setLessonState((s) => ({ ...s, loading: true, error: null }));

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 9000);

    try {
      const fetchUrl = `${url}${url.includes("?") ? "&" : "?"}v=${Date.now()}`;
      const res = await fetch(fetchUrl, {
        method: "GET",
        signal: controller.signal,
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const parsed = safeParseJSON(text);
      if (!parsed.ok) throw new Error(parsed.error);

      const payload = parsed.value;
      if (!payload?.lessons) throw new Error("Missing lessons in JSON");
      const remoteForGroup = payload.lessons[activeChild.yearGroup];
      if (!remoteForGroup)
        throw new Error(`Missing year group: ${activeChild.yearGroup}`);

      const validation = validateRemoteLesson(remoteForGroup);
      if (validation) throw new Error(validation);

      saveCache(todayISO, payload);

      setLessonState({
        lesson: hydrateRemoteLesson(remoteForGroup),
        source: {
          kind: "remote",
          updatedAt: payload.updatedAt,
          lessonDate: payload.lessonDate,
        },
        loading: false,
        error: null,
      });
    } catch (e: any) {
      const cache = loadCache(todayISO);
      const cached = cache?.payload?.lessons?.[activeChild.yearGroup];

      if (cached && !validateRemoteLesson(cached)) {
        setLessonState({
          lesson: hydrateRemoteLesson(cached),
          source: {
            kind: "cache",
            cachedAt: cache.cachedAt,
            updatedAt: cache.payload.updatedAt,
            lessonDate: cache.payload.lessonDate,
          },
          loading: false,
          error: `Using cached lesson (offline): ${String(e?.message || e)}`,
        });
      } else {
        setLessonState({
          lesson: buildFallbackLessonForYearGroup(
            activeChild.yearGroup,
            activeChild.name
          ),
          source: { kind: "fallback", reason: "Remote fetch failed" },
          loading: false,
          error: String(e?.message || e),
        });
      }
    } finally {
      window.clearTimeout(timeout);
    }
  }

  useEffect(() => {
    if (!isLoggedIn) return;
    fetchRemoteLessonsOnce();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, activeChild.yearGroup, contentUrl]);

  useEffect(() => {
    // reset view when switching kid
    setActiveTileIndex(null);
    setShowCheer(false);
  }, [activeChildId]);

  function openTile(index: number) {
    fireHaptic(10);
    setActiveTileIndex(index);
  }

  function closeTile() {
    fireHaptic(6);
    setActiveTileIndex(null);
  }

  function markDone(cardId: string) {
    setCompletedByChild((prev) => {
      const existing = prev[activeChild.id] || [];
      if (existing.includes(cardId)) return prev;
      return { ...prev, [activeChild.id]: [...existing, cardId] };
    });

    fireHaptic(14);

    const willBeDone = tileDoneCount + 1 >= tiles.length;
    if (willBeDone && !cheerShownRef.current[activeChild.id]) {
      cheerShownRef.current[activeChild.id] = true;
      window.setTimeout(() => setShowCheer(true), 260);
    }
  }

  const openActions = (pref: "pdf" | "print") => {
    setSheetKind("actions");
    setPreferredAction(pref);
    setSheetOpen(true);
    fireHaptic(12);
  };

  const openSettings = () => {
    setSheetKind("settings");
    setPreferredAction(null);
    setSheetOpen(true);
    fireHaptic(12);
  };

  const closeSheet = () => {
    setSheetOpen(false);
    window.setTimeout(() => {
      setSheetKind("none");
      setPreferredAction(null);
    }, 180);
  };

  const postItRotations = useMemo(
    () => ["-1deg", "1deg", "-1.5deg", "1.2deg", "-1deg", "0.8deg"],
    []
  );

  const activeCard = activeTileIndex == null ? null : tiles[activeTileIndex];

  return (
    <>
      <style>{CSS}</style>

      <div className="shell">
        <div className="phone">
          <div className="notch" />

          {/* INTRO + SETUP (login) */}
          {!isLoggedIn && (
            <>
              <div className="setupBase">
                <h2 className="setupTitle">Who is teaching today?</h2>
                <p className="setupSub">
                  Screen-free learning — you guide, they do.
                </p>

                <input
                  className="field"
                  placeholder="Parent’s First Name"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                />
                <input
                  className="field"
                  placeholder="Child’s First Name"
                  value={childNameDraft}
                  onChange={(e) => setChildNameDraft(e.target.value)}
                />

                <div style={{ fontWeight: 950, marginBottom: 8 }}>
                  Year group
                </div>
                <div className="seg" style={{ marginBottom: 22 }}>
                  {(["Reception", "Year 1", "Year 2"] as YearGroup[]).map(
                    (yg) => (
                      <button
                        key={yg}
                        type="button"
                        className={`segBtn ${
                          yearGroupDraft === yg ? "active" : ""
                        }`}
                        onClick={() => {
                          fireHaptic(8);
                          setYearGroupDraft(yg);
                        }}
                      >
                        {yg}
                      </button>
                    )
                  )}
                </div>

                <button
                  className="primaryBtn"
                  disabled={!parentName.trim() || !childNameDraft.trim()}
                  onClick={() => {
                    fireHaptic(16);
                    const mainKid = {
                      id: "c1",
                      name: childNameDraft.trim(),
                      yearGroup: yearGroupDraft,
                    };
                    const sibling = {
                      id: "c2",
                      name: "Sibling",
                      yearGroup: "Year 1" as YearGroup,
                    };
                    setProfiles([mainKid, sibling]);
                    setActiveChildId("c1");
                    setCompletedByChild({ c1: [], c2: [] });
                    setIsLoggedIn(true);
                    setTab("home");
                  }}
                >
                  Start Pilot
                </button>

                <div
                  className="small muted"
                  style={{ marginTop: 14, textAlign: "center" }}
                >
                  Tip: you can switch kids later in the <b>Kids</b> tab.
                </div>
              </div>

              <div className={`introPanel ${setupMode ? "hidden" : ""}`}>
                <div className="introHero">
                  <h1 className="introH1">
                    The 20‑Minute
                    <br />
                    Magic Bond.
                  </h1>
                  <p className="introP">
                    Your daily guide to screen-free teaching at home.
                  </p>
                </div>

                <div className="benefitCard">
                  <div
                    className="benefitIcon"
                    style={{ background: "#dbeafe", color: "#1e40af" }}
                  >
                    <Brain size={22} />
                  </div>
                  <div>
                    <div className="benefitTitle">Boosts brain power</div>
                    <div className="benefitSub">
                      1‑to‑1 interaction can beat screens for focus.
                    </div>
                  </div>
                </div>

                <div className="benefitCard">
                  <div
                    className="benefitIcon"
                    style={{ background: "#fce7f3", color: "#be185d" }}
                  >
                    <Heart size={22} />
                  </div>
                  <div>
                    <div className="benefitTitle">Builds connection</div>
                    <div className="benefitSub">
                      Create small moments of joy every day.
                    </div>
                  </div>
                </div>

                <div className="benefitCard" style={{ marginBottom: 28 }}>
                  <div
                    className="benefitIcon"
                    style={{ background: "#dcfce7", color: "#15803d" }}
                  >
                    <Rocket size={22} />
                  </div>
                  <div>
                    <div className="benefitTitle">School‑ready</div>
                    <div className="benefitSub">
                      Aligned with UK EYFS/KS1 goals.
                    </div>
                  </div>
                </div>

                <button
                  className="primaryBtn"
                  onClick={() => {
                    fireHaptic(12);
                    setSetupMode(true);
                  }}
                >
                  Continue to Setup
                </button>
              </div>
            </>
          )}

          {/* MAIN APP */}
          {isLoggedIn && (
            <>
              <div className="topFixed">
                <header className="appbar">
                  <div className="headerRow">
                    <div>
                      <div className="dateLine">{formatDateUK(today)}</div>
                      <div className="hello">
                        Hello, {parentName.trim() || "Parent"}
                      </div>
                    </div>
                    <div className="streakPill">
                      <Flame size={18} fill="#ef4444" color="#ef4444" />
                      <span className="streakText">
                        {streakByChild[activeChild.id] ?? 0} DAY STREAK
                      </span>
                    </div>
                  </div>

                  <div className="actionRow">
                    <button
                      className="iconBtn"
                      onClick={() => openActions("pdf")}
                      aria-label="PDF"
                    >
                      <Download size={18} />
                    </button>
                    <button
                      className="iconBtn"
                      onClick={() => openActions("print")}
                      aria-label="Print"
                    >
                      <Printer size={18} />
                    </button>
                    <button
                      className="iconBtn"
                      onClick={openSettings}
                      aria-label="Settings"
                    >
                      <Heart size={18} />
                    </button>
                  </div>
                </header>
              </div>

              <div className="scroll">
                <div className="scrollInner">
                  {tab === "home" ? (
                    <div className="section">
                      <div>
                        <div className="missionLabel">TODAY’S MISSION</div>
                        <div className="missionTitle">{lesson.theme}</div>

                        <div className="missionMeta">
                          <div className="small muted">
                            ~{lesson.totalMinutes} mins •{" "}
                            <span className="tabnums">{tileDoneCount}/6</span>{" "}
                            complete
                          </div>
                          <div
                            className="small muted2"
                            style={{ fontWeight: 950 }}
                          >
                            {activeChild.name} • {activeChild.yearGroup}
                          </div>
                        </div>

                        <div className="todayBadges">
                          <span
                            className={`badge ${
                              lessonState.loading ? "" : "good"
                            }`}
                          >
                            <Sparkles size={16} />{" "}
                            {lessonState.loading
                              ? "Updating"
                              : "Lesson unlocked"}
                          </span>
                          <span className="badge purple">
                            <Timer size={16} /> {lesson.totalMinutes} mins
                          </span>
                          <span className="badge">
                            <Download size={16} /> Printable
                          </span>
                        </div>

                        {lessonState.error && (
                          <div
                            className="small muted"
                            style={{ marginTop: 10 }}
                          >
                            {lessonState.error}
                          </div>
                        )}

                        <div className="postitGrid" style={{ marginTop: 18 }}>
                          {tiles.map((c, idx) => {
                            const done = completedSet.has(c.id);
                            const rot = postItRotations[idx] || "0deg";
                            return (
                              <button
                                key={c.id}
                                type="button"
                                className={`postit k-${c.kind} ${
                                  done ? "done" : ""
                                }`}
                                // @ts-ignore
                                style={{ "--rot": rot }}
                                onClick={() => openTile(idx)}
                                aria-label={c.title}
                              >
                                <div className="postitIn">
                                  <div className="postitTop">
                                    <div className="postitIcon">{c.icon}</div>
                                    {done ? (
                                      <span className="statusChip">
                                        <CheckCircle2 size={14} /> Done
                                      </span>
                                    ) : (
                                      <span className="statusChip">
                                        <Timer size={14} /> {c.minutes}m
                                      </span>
                                    )}
                                  </div>

                                  <div className="postitTitle">{c.title}</div>
                                  <div className="postitMeta">
                                    {c.minutes} MINS
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="small muted" style={{ marginTop: -6 }}>
                        Tip: Tap a post‑it, follow the parent script, hit Done.
                      </div>
                    </div>
                  ) : tab === "calendar" ? (
                    <div className="section">
                      <div style={{ fontWeight: 950, fontSize: 18 }}>
                        Calendar
                      </div>
                      <div className="small muted">
                        (Keeping calendar simple for demo.)
                      </div>
                      <div className="small muted">
                        Month: {monthLabelUK(today)}
                      </div>
                    </div>
                  ) : (
                    <div className="section">
                      <div style={{ fontWeight: 950, fontSize: 18 }}>Kids</div>
                      <div className="small muted">
                        Switch between siblings.
                      </div>

                      <div style={{ display: "grid", gap: 12, marginTop: 10 }}>
                        {profiles.map((p) => {
                          const active = p.id === activeChildId;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              className="rowBtn"
                              onClick={() => {
                                fireHaptic(10);
                                setActiveChildId(p.id);
                                setTab("home");
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  gap: 12,
                                  alignItems: "center",
                                }}
                              >
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontWeight: 950 }}>
                                    {p.name}
                                  </div>
                                  <div className="small muted">
                                    {p.yearGroup}
                                  </div>
                                </div>
                                <div
                                  className={`statusChip ${active ? "" : ""}`}
                                >
                                  {active ? "Active" : "Select"}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div style={{ marginTop: 14 }}>
                        <div
                          className="small muted2"
                          style={{ fontWeight: 950, marginBottom: 8 }}
                        >
                          Edit active child
                        </div>
                        <input
                          className="field"
                          style={{ marginBottom: 12 }}
                          value={activeChild.name}
                          onChange={(e) => {
                            const v = e.target.value;
                            setProfiles((prev) =>
                              prev.map((x) =>
                                x.id === activeChild.id ? { ...x, name: v } : x
                              )
                            );
                          }}
                        />
                        <div className="seg" style={{ marginBottom: 12 }}>
                          {(
                            ["Reception", "Year 1", "Year 2"] as YearGroup[]
                          ).map((yg) => (
                            <button
                              key={yg}
                              type="button"
                              className={`segBtn ${
                                activeChild.yearGroup === yg ? "active" : ""
                              }`}
                              onClick={() => {
                                fireHaptic(8);
                                setProfiles((prev) =>
                                  prev.map((x) =>
                                    x.id === activeChild.id
                                      ? { ...x, yearGroup: yg }
                                      : x
                                  )
                                );
                              }}
                            >
                              {yg}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="bottomTabs">
                <button
                  type="button"
                  className={`tabBtn ${tab === "home" ? "active" : ""}`}
                  onClick={() => setTab("home")}
                >
                  <Home size={18} /> Today
                </button>
                <button
                  type="button"
                  className={`tabBtn ${tab === "calendar" ? "active" : ""}`}
                  onClick={() => setTab("calendar")}
                >
                  <CalendarDays size={18} /> Calendar
                </button>
                <button
                  type="button"
                  className={`tabBtn ${tab === "kids" ? "active" : ""}`}
                  onClick={() => setTab("kids")}
                >
                  <Users size={18} /> Kids
                </button>
              </div>

              {activeCard && (
                <div className="modalWrap" role="dialog" aria-modal="true">
                  <button
                    type="button"
                    className="modalBackdrop"
                    aria-label="Close"
                    onClick={closeTile}
                  />
                  <div className="modalCard">
                    <div className="modalPad">
                      <div className="modalTop">
                        <div style={{ minWidth: 0 }}>
                          <div className="modalTitle">{activeCard.title}</div>
                          <div className="modalSub">
                            <span className="tabnums">
                              {activeCard.minutes} mins
                            </span>{" "}
                            • {lesson.theme} • {activeChild.name}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="modalClose"
                          onClick={closeTile}
                          aria-label="Close"
                        >
                          <X size={18} />
                        </button>
                      </div>

                      <div style={{ marginTop: 12, overflow: "auto" }}>
                        <div className="noteSheet">
                          <div className="noteSheetIn">
                            {activeCard.sayThis && (
                              <div
                                className="script"
                                style={{ marginBottom: 12 }}
                              >
                                <div className="blockTitle">Parent script</div>
                                <div
                                  style={{
                                    marginTop: 8,
                                    fontSize: 14,
                                    lineHeight: 1.45,
                                  }}
                                >
                                  “{activeCard.sayThis}”
                                </div>
                              </div>
                            )}

                            <div className="block">
                              <div className="blockTitle">Steps</div>
                              <div className="steps">
                                {activeCard.steps.map((s, idx) => (
                                  <div className="step" key={idx}>
                                    <div className="stepNum">{idx + 1}</div>
                                    <div className="stepText">{s}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div style={{ marginTop: 12 }}>
                        <button
                          type="button"
                          className="primaryBtn"
                          disabled={completedSet.has(activeCard.id)}
                          onClick={() => {
                            if (completedSet.has(activeCard.id)) return;
                            markDone(activeCard.id);
                            if (
                              activeTileIndex != null &&
                              activeTileIndex < tiles.length - 1
                            )
                              setActiveTileIndex(activeTileIndex + 1);
                            else closeTile();
                          }}
                        >
                          {completedSet.has(activeCard.id) ? (
                            <span
                              style={{
                                display: "inline-flex",
                                gap: 10,
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Check size={18} /> Completed
                            </span>
                          ) : (
                            "Done"
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {showCheer && (
                <div className="modalWrap" role="dialog" aria-modal="true">
                  <button
                    type="button"
                    className="modalBackdrop"
                    aria-label="Close"
                    onClick={() => setShowCheer(false)}
                  />
                  <div className="modalCard">
                    <div className="modalPad">
                      <div className="modalTop">
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 18,
                              fontWeight: 950,
                              display: "inline-flex",
                              gap: 10,
                              alignItems: "center",
                            }}
                          >
                            <Music size={18} /> Cheer card
                          </div>
                          <div className="modalSub">
                            You finished today’s 6 activities 🎉
                          </div>
                        </div>
                        <button
                          type="button"
                          className="modalClose"
                          onClick={() => setShowCheer(false)}
                          aria-label="Close"
                        >
                          <X size={18} />
                        </button>
                      </div>

                      <div style={{ marginTop: 12 }}>
                        <div className="block">
                          <div className="blockTitle">Nursery rhyme</div>
                          <div
                            style={{
                              marginTop: 10,
                              fontSize: 14,
                              lineHeight: 1.55,
                              whiteSpace: "pre-wrap",
                            }}
                          >
                            {CHEER_RHYME}
                          </div>
                        </div>

                        <button
                          type="button"
                          className="primaryBtn"
                          onClick={() => setShowCheer(false)}
                          style={{ marginTop: 12 }}
                        >
                          Back to Today
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <BottomSheet
                open={sheetOpen}
                kind={sheetKind}
                preferredAction={preferredAction}
                title={sheetKind === "settings" ? "Settings" : "Quick Actions"}
                onClose={closeSheet}
              >
                {sheetKind === "actions" ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <ActionRow
                      emphasis={preferredAction === "pdf"}
                      icon={<Download size={16} />}
                      title="Download printable PDF"
                      subtitle="Print-friendly plan, zero screen-time for kids."
                      onPress={() => {
                        downloadLessonPDF(
                          lesson,
                          parentName,
                          activeChild.name,
                          activeChild.yearGroup
                        );
                        closeSheet();
                      }}
                    />
                    <ActionRow
                      emphasis={preferredAction === "print"}
                      icon={<Printer size={16} />}
                      title="Print"
                      subtitle="Opens your browser print dialog."
                      onPress={() => {
                        window.print();
                        closeSheet();
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 950,
                          marginBottom: 8,
                        }}
                      >
                        Content URL (Netlify JSON)
                      </div>
                      <div className="small muted" style={{ marginBottom: 8 }}>
                        Paste your JSON URL here. Tip: you can update the file
                        daily without changing the app.
                      </div>
                      <input
                        className="field"
                        value={contentUrlDraft}
                        onChange={(e) => setContentUrlDraft(e.target.value)}
                        placeholder="https://…/lessons.json"
                      />
                      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                        <button
                          type="button"
                          className="rowBtn emph"
                          onClick={() => {
                            fireHaptic(10);
                            saveContentUrl(contentUrlDraft);
                            setContentUrl(contentUrlDraft.trim());
                          }}
                          style={{ textAlign: "center", fontWeight: 950 }}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="rowBtn"
                          onClick={async () => {
                            fireHaptic(10);
                            setContentRefreshing(true);
                            await fetchRemoteLessonsOnce();
                            setContentRefreshing(false);
                          }}
                          style={{ textAlign: "center", fontWeight: 950 }}
                        >
                          {contentRefreshing ? "Refreshing…" : "Refresh"}
                        </button>
                      </div>
                    </div>

                    <ActionRow
                      emphasis={false}
                      icon={<UserRound size={16} />}
                      title="Reset demo"
                      subtitle="Shows the intro + setup screens again."
                      onPress={() => {
                        try {
                          localStorage.removeItem(STORAGE.user);
                          localStorage.removeItem(STORAGE.onboardingSeen);
                        } catch {
                          // ignore
                        }
                        closeSheet();
                        setIsLoggedIn(false);
                        setSetupMode(false);
                      }}
                    />
                  </div>
                )}
              </BottomSheet>
            </>
          )}
        </div>
      </div>
    </>
  );
}
