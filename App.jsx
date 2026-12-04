import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Mountain,
  Shirt,
  CheckSquare,
  Flame,
  Newspaper,
  Palette,
  Headphones,
  Volume2,
  VolumeX,
  Plus,
  Minus,
  RotateCcw,
  Share2,
  Copy,
  Check,
  Sparkles,
  Cloud,
  Sun,
  Moon,
  CloudRain,
  Snowflake,
  MapPin,
  Download,
  Eraser,
  Undo2,
  Trash2,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Lock,
  Unlock,
  Settings,
  RefreshCw,
  Send,
  Users,
  X,
} from 'lucide-react';
import Peer from 'peerjs';
import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://rwhjgsadzsyjisbspigf.supabase.co';
const LS_URL_KEY = 'hillbestie_custom_supabase_url';
const LS_ANON_KEY = 'hillbestie_custom_supabase_anon_key';

function getSupabaseConfig() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  const localUrl = typeof window !== 'undefined' ? localStorage.getItem(LS_URL_KEY)?.trim() : '';
  const localKey = typeof window !== 'undefined' ? localStorage.getItem(LS_ANON_KEY)?.trim() : '';

  const url = envUrl || localUrl || DEFAULT_SUPABASE_URL;
  const anonKey = envKey || localKey || '';
  return { url, anonKey, isConfigured: Boolean(url && anonKey) };
}

function saveLocalSupabaseConfig(url, anonKey) {
  if (typeof window === 'undefined') return;
  if (url?.trim()) {
    localStorage.setItem(LS_URL_KEY, url.trim().replace(/\/rest\/v1\/?$/, ''));
  }
  if (anonKey?.trim()) {
    localStorage.setItem(LS_ANON_KEY, anonKey.trim());
  }
}

let cachedClient = null;
let cachedSignature = '';

function getSupabaseClient() {
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;
  const sig = `${url}::${anonKey}`;
  if (cachedClient && cachedSignature === sig) {
    return cachedClient;
  }
  try {
    cachedClient = createClient(url, anonKey, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
    cachedSignature = sig;
    return cachedClient;
  } catch (err) {
    console.error('Supabase init failed:', err);
    return null;
  }
}

// ============================================================================
// 1. CONSTANTS & PRESETS
// ============================================================================

const WORLD_WIDTH = 1800;
const WORLD_HEIGHT = 820;

const BIOMES = [
  { id: 'snow', label: '❄️ 雪國冰峰', x: 200, desc: '終年飄雪的靜謐冰峰與雪人小屋' },
  { id: 'lake', label: '🏞️ 溪畔湖泊', x: 540, desc: '清澈見底的翡翠湖泊與潺潺小溪' },
  { id: 'center', label: '🌿 療癒主山丘', x: 910, desc: '兩人共同經營的溫暖日常主舞台' },
  { id: 'desert', label: '🌵 仙人掌沙丘', x: 1290, desc: '金色夕陽下的仙人掌與沙丘綠洲' },
  { id: 'volcano', label: '🌋 熔岩火山', x: 1620, desc: '流動著暖橘岩漿的壯麗火山秘境' },
];

const INITIAL_PETS = [
  {
    id: 'pet-shiba',
    species: 'shiba',
    name: '豆漿',
    x: 840,
    y: 525,
    dir: 1,
    source: '初始守護夥伴（常駐小山丘）',
    quote: '汪！今天也要記得喝水、早點休息喔～',
  },
  {
    id: 'pet-cat',
    species: 'cat',
    name: '奶蓋',
    x: 980,
    y: 530,
    dir: -1,
    source: '初始守護夥伴（常駐小山丘）',
    quote: '呼嚕嚕～在湖邊和山丘散步最舒服了！',
  },
];

const DEFAULT_TASKS = [
  {
    id: 'task-sleep-early',
    category: 'sleep',
    title: '00:30 前放下手機準時睡覺',
    is_completed: false,
    reward_type: 'lamp',
    reward_name: '暖黃歐風小路燈',
    reward_pos: { x: 825, y: 430 },
    reward_pet: null,
  },
  {
    id: 'task-wake-up',
    category: 'sleep',
    title: '睡滿 7.5 小時元氣起床',
    is_completed: false,
    reward_type: 'cafe',
    reward_name: '手沖燕麥咖啡木屋',
    reward_pos: { x: 745, y: 425 },
    reward_pet: {
      id: 'pet-bunny',
      species: 'bunny',
      name: '麻糬',
      x: 780,
      y: 515,
      dir: 1,
      source: '完成「睡滿 7.5 小時元氣起床」解鎖',
      quote: '早安！剛沖好的燕麥拿鐵最香了～',
    },
  },
  {
    id: 'task-water',
    category: 'daily',
    title: '喝滿 2000cc 溫開水',
    is_completed: false,
    reward_type: 'flower',
    reward_name: '雛菊向日葵小花圃',
    reward_pos: { x: 925, y: 410 },
    reward_pet: null,
  },
  {
    id: 'task-workout',
    category: 'daily',
    title: '伸展或運動 20 分鐘',
    is_completed: false,
    reward_type: 'camp',
    reward_name: '奶油三角露營帳篷',
    reward_pos: { x: 1065, y: 440 },
    reward_pet: {
      id: 'pet-duck',
      species: 'duck',
      name: '布丁',
      x: 1030,
      y: 525,
      dir: -1,
      source: '完成「伸展或運動 20 分鐘」解鎖',
      quote: '嘎嘎！動一動身體整個人都輕盈起來了！',
    },
  },
  {
    id: 'task-temp-1',
    category: 'temp',
    title: '拍一張今天的天空或午餐分享給閨蜜',
    is_completed: false,
    reward_type: 'bakery',
    reward_name: '法式可頌麵包餐車',
    reward_pos: { x: 990, y: 425 },
    reward_pet: null,
  },
];

const FACILITY_PRESETS = [
  { type: 'bakery', name: '法式可頌麵包餐車', emoji: '🥐' },
  { type: 'cafe', name: '手沖燕麥咖啡木屋', emoji: '☕' },
  { type: 'camp', name: '奶油三角露營帳篷', emoji: '⛺' },
  { type: 'flower', name: '雛菊向日葵小花圃', emoji: '🌻' },
  { type: 'lamp', name: '暖黃歐風小路燈', emoji: '🏮' },
  { type: 'fountain', name: '星願許願小噴泉', emoji: '⛲' },
];

const PET_PRESETS = [
  { species: 'none', name: '無附贈萌寵', emoji: '✨' },
  { species: 'bunny', name: '麻糬（垂耳兔）', emoji: '🐰' },
  { species: 'duck', name: '布丁（奶油鴨）', emoji: '🦆' },
  { species: 'fox', name: '栗子（小赤狐）', emoji: '🦊' },
  { species: 'penguin', name: '糰子（小企鵝）', emoji: '🐧' },
];

const SKIN_TONES = ['#FDE4D0', '#F7D0B5', '#E8B896', '#C98E67', '#8D5B3C'];
const HAIR_COLORS = ['#2B211B', '#5A3A29', '#9C6644', '#D4A373', '#E07A5F', '#6D597A'];
const HAIR_STYLES = [
  { id: 'long', label: '柔順長直髮' },
  { id: 'bob', label: '日系鮑伯頭' },
  { id: 'twin', label: '俏皮雙馬尾' },
  { id: 'bun', label: '慵懶丸子頭' },
];
const TOP_OPTIONS = [
  { id: 'cream-knit', label: '奶油針織衫', color: '#FFF8EB' },
  { id: 'sage-cardigan', label: '鼠尾草開襟衫', color: '#A3B18A' },
  { id: 'peach-blouse', label: '蜜桃泡泡袖', color: '#F4A261' },
  { id: 'sky-hoodie', label: '晴空連帽衛衣', color: '#90E0EF' },
  { id: 'berry-vest', label: '莓果學院背心', color: '#E56B6F' },
];
const BOTTOM_OPTIONS = [
  { id: 'denim-skirt', label: '丹寧A字裙', color: '#577590' },
  { id: 'pleated-beige', label: '燕麥百褶裙', color: '#E6CCB2' },
  { id: 'wide-pants', label: '焦糖寬褲', color: '#B08968' },
  { id: 'black-shorts', label: '百搭短褲', color: '#3D405B' },
];
const ACC_OPTIONS = [
  { id: 'none', label: '無飾品' },
  { id: 'beret', label: '法式貝雷帽' },
  { id: 'glasses', label: '文青細框眼鏡' },
  { id: 'bow', label: '蝴蝶結髮夾' },
];

const GOSSIP_STATUSES = [
  { id: 'hot', label: '🔥 熱夯中', badgeClass: 'bg-rose-100 text-rose-800 border-rose-300' },
  { id: 'ongoing', label: '✍️ 連載中', badgeClass: 'bg-amber-100 text-amber-800 border-amber-300' },
  { id: 'exclusive', label: '✨ 獨家爆料', badgeClass: 'bg-purple-100 text-purple-800 border-purple-300' },
  { id: 'ended', label: '✅ 已完結', badgeClass: 'bg-stone-200 text-stone-700 border-stone-400' },
];

const CANVAS_COLORS = [
  '#3E362E',
  '#E07A5F',
  '#F2CC8F',
  '#81B29A',
  '#577590',
  '#B56576',
  '#9B5DE5',
  '#FFFFFF',
];

const ASMR_TRIGGERS = [
  { id: 'rain', label: '🌧️ 雨打屋簷', desc: '細密溫柔的屋簷雨滴聲' },
  { id: 'pages', label: '📖 翻書沙沙', desc: '慢節奏翻閱紙張的清脆感' },
  { id: 'tapping', label: '🪵 木頭輕敲', desc: '療癒節奏感原木輕敲聲' },
  { id: 'kettle', label: '☕ 手沖沸水', desc: '咖啡壺細水長流注水聲' },
  { id: 'purr', label: '🐱 貓咪呼嚕', desc: '低頻溫暖的奶蓋呼嚕聲' },
];

// ============================================================================
// 2. TIME & RESET HELPERS
// ============================================================================

function getLocalDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// 每日凌晨 03:00 邏輯日期（00:00 ~ 02:59 仍屬於前一日的報紙週期，03:00 一到即切換清零）
function getLogicalDay3AM(date = new Date()) {
  const shifted = new Date(date.getTime() - 3 * 60 * 60 * 1000);
  return getLocalDateStr(shifted);
}

function getCountdownToMidnight(now = new Date()) {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const diff = Math.max(0, next.getTime() - now.getTime());
  const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
  return `${h}:${m}`;
}

function getCountdownTo3AM(now = new Date()) {
  const next = new Date(now);
  if (now.getHours() >= 3) {
    next.setDate(next.getDate() + 1);
  }
  next.setHours(3, 0, 0, 0);
  const diff = Math.max(0, next.getTime() - now.getTime());
  const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function getCanvasRemainingText(createdAt, nowMs) {
  const expireAt = createdAt + 24 * 60 * 60 * 1000;
  const diff = Math.max(0, expireAt - nowMs);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h} 小時 ${m} 分`;
}

// 根據 X 座標計算該地貌的自然地面高度 Y
function getGroundYAtX(x) {
  if (x < 360) {
    // 雪山坡度
    return 470 + Math.sin((x / 360) * Math.PI) * -25;
  }
  if (x < 720) {
    // 湖泊溪流低谷
    return 495 + Math.sin(((x - 360) / 360) * Math.PI) * 20;
  }
  if (x < 1120) {
    // 療癒主山丘微拱
    return 475 - Math.sin(((x - 720) / 400) * Math.PI) * 35;
  }
  if (x < 1460) {
    // 沙漠沙丘起伏
    return 485 + Math.sin(((x - 1120) / 340) * Math.PI * 2) * 18;
  }
  // 火山山麓
  return 475 - Math.sin(((x - 1460) / 340) * Math.PI) * 25;
}

function createInitialRoomState() {
  const today = getLocalDateStr();
  const gossipDay = getLogicalDay3AM();
  return {
    lastDate: today,
    gossipDay,
    streakDays: 1,
    profiles: {
      me: {
        nickname: '小蓁',
        city: 'Taipei',
        cityDisplay: '台北',
        lat: 25.033,
        lon: 121.5654,
        mood: '今天也要在五座山丘之間開心探險 ✨',
        allow_dressup: true,
        pos: { x: 875, y: 475 },
        dir: 1,
        outfit: {
          skin: '#FDE4D0',
          hair: 'long',
          hairColor: '#2B211B',
          top: 'cream-knit',
          bottom: 'denim-skirt',
          acc: 'beret',
        },
      },
      bestie: {
        nickname: '阿涵',
        city: 'Hualien',
        cityDisplay: '花蓮',
        lat: 23.9872,
        lon: 121.6016,
        mood: '吹著太平洋的風想念我的閨蜜 🌊',
        allow_dressup: true,
        pos: { x: 945, y: 475 },
        dir: -1,
        outfit: {
          skin: '#F7D0B5',
          hair: 'bob',
          hairColor: '#5A3A29',
          top: 'sage-cardigan',
          bottom: 'pleated-beige',
          acc: 'glasses',
        },
      },
    },
    buildings: [],
    pets: INITIAL_PETS,
    tasks: DEFAULT_TASKS,
    emergencyPoll: {
      active: true,
      question: '今晚跨城同步宵夜要選哪一派？',
      options: ['暖呼呼麻辣燙 🍲', '邪惡炸雞配氣泡飲 🍗'],
      votes: { me: null, bestie: null },
    },
    gossipNews: [
      {
        id: 'news-welcome',
        title: '號外！雙人五大地貌小山丘正式開張啦',
        content:
          '從雪國冰峰、翡翠湖泊到熔岩火山都能自由散步！長按角色或小動物還能幫大家搬家喔～',
        status: 'hot',
        author: '小蓁',
        createdAt: Date.now(),
      },
    ],
    canvasData: {
      createdAt: Date.now(),
      strokes: [],
    },
    asmrEvent: null,
  };
}

// ============================================================================
// 3. WEB AUDIO SYNTHESIZER (Nature White Noise + ASMR Triggers)
// ============================================================================

class AmbientSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.activePreset = null;
    this.nodes = [];
    this.intervalId = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.35;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.nodes.forEach((n) => {
      try {
        n.stop?.();
        n.disconnect?.();
      } catch (_) {}
    });
    this.nodes = [];
    this.activePreset = null;
  }

  setVolume(val) {
    this.ensureContext();
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.08);
    }
  }

  createNoiseBuffer(seconds = 3) {
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate * seconds, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      // Pink/Brownian warmth
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 2.8;
    }
    return buffer;
  }

  playPreset(preset) {
    this.ensureContext();
    this.stop();
    this.activePreset = preset;

    const buffer = this.createNoiseBuffer(4);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    if (preset === 'forest') {
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.7;
      gain.gain.value = 0.55;
      // Gentle occasional bird chirp
      this.intervalId = setInterval(() => {
        if (!this.ctx || this.activePreset !== 'forest') return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const birdGain = this.ctx.createGain();
        osc.type = 'sine';
        const baseFreq = 1900 + Math.random() * 900;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.28, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.26);
        birdGain.gain.setValueAtTime(0.001, now);
        birdGain.gain.linearRampToValueAtTime(0.06, now + 0.05);
        birdGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
        osc.connect(birdGain);
        birdGain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.32);
      }, 3600);
    } else if (preset === 'stream') {
      filter.type = 'bandpass';
      filter.frequency.value = 780;
      filter.Q.value = 0.9;
      gain.gain.value = 0.65;
    } else if (preset === 'campfire') {
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      gain.gain.value = 0.7;
      // Warm crackle pops
      this.intervalId = setInterval(() => {
        if (!this.ctx || this.activePreset !== 'campfire') return;
        const now = this.ctx.currentTime;
        const popOsc = this.ctx.createOscillator();
        const popGain = this.ctx.createGain();
        popOsc.type = 'triangle';
        popOsc.frequency.setValueAtTime(120 + Math.random() * 260, now);
        popGain.gain.setValueAtTime(0.09, now);
        popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        popOsc.connect(popGain);
        popGain.connect(this.masterGain);
        popOsc.start(now);
        popOsc.stop(now + 0.05);
      }, 650);
    } else if (preset === 'rain') {
      filter.type = 'lowpass';
      filter.frequency.value = 1150;
      gain.gain.value = 0.6;
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();
    this.nodes.push(src, filter, gain);
  }

  playAsmrTrigger(triggerId) {
    this.ensureContext();
    const now = this.ctx.currentTime;

    if (triggerId === 'tapping') {
      [0, 0.22, 0.44, 0.78, 1.0].forEach((offset, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx % 2 === 0 ? 310 : 365, now + offset);
        osc.frequency.exponentialRampToValueAtTime(140, now + offset + 0.07);
        g.gain.setValueAtTime(0.28, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.1);
      });
    } else if (triggerId === 'purr') {
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 54;
      lfo.frequency.value = 26;
      lfoGain.gain.value = 18;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 190;

      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.25, now + 0.4);
      g.gain.linearRampToValueAtTime(0.001, now + 2.8);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 2.9);
      lfo.stop(now + 2.9);
    } else {
      // Rain / Pages / Kettle gentle filtered noise burst
      const buf = this.createNoiseBuffer(2.5);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = triggerId === 'pages' ? 'highpass' : 'bandpass';
      filt.frequency.value = triggerId === 'pages' ? 1800 : triggerId === 'kettle' ? 950 : 680;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.3);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      src.connect(filt);
      filt.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + 2.5);
    }
  }
}

// ============================================================================
// 4. SVG ART COMPONENTS (Paper Doll, Pets, Facilities)
// ============================================================================

function PaperDollAvatar({ outfit, scale = 1, flip = false, walking = false }) {
  const o = outfit || {};
  const skin = o.skin || '#FDE4D0';
  const hairColor = o.hairColor || '#2B211B';
  const topObj = TOP_OPTIONS.find((t) => t.id === o.top) || TOP_OPTIONS[0];
  const botObj = BOTTOM_OPTIONS.find((b) => b.id === o.bottom) || BOTTOM_OPTIONS[0];

  return (
    <g
      transform={`scale(${flip ? -scale : scale}, ${scale})`}
      className={walking ? 'animate-walk-bob' : ''}
    >
      {/* Shadow */}
      <ellipse cx="0" cy="36" rx="16" ry="5" fill="rgba(0,0,0,0.18)" />
      {/* Back Hair */}
      {o.hair === 'long' && (
        <rect x="-15" y="-26" width="30" height="44" rx="14" fill={hairColor} />
      )}
      {o.hair === 'twin' && (
        <>
          <ellipse cx="-18" cy="-14" rx="6" ry="18" fill={hairColor} />
          <ellipse cx="18" cy="-14" rx="6" ry="18" fill={hairColor} />
        </>
      )}
      {o.hair === 'bun' && <circle cx="0" cy="-34" r="9" fill={hairColor} />}

      {/* Legs */}
      <rect x="-8" y="16" width="5" height="17" rx="2.5" fill={skin} />
      <rect x="3" y="16" width="5" height="17" rx="2.5" fill={skin} />
      {/* Shoes */}
      <ellipse cx="-6" cy="34" rx="5" ry="3" fill="#4A3F35" />
      <ellipse cx="6" cy="34" rx="5" ry="3" fill="#4A3F35" />

      {/* Bottom */}
      <path d="M-11 8 L11 8 L14 21 L-14 21 Z" fill={botObj.color} />

      {/* Top */}
      <rect x="-12" y="-8" width="24" height="18" rx="6" fill={topObj.color} />
      {/* Arms */}
      <rect x="-16" y="-6" width="5" height="14" rx="2.5" fill={skin} />
      <rect x="11" y="-6" width="5" height="14" rx="2.5" fill={skin} />

      {/* Head */}
      <circle cx="0" cy="-19" r="13" fill={skin} />
      {/* Front Bangs */}
      <path
        d="M-13 -20 C-13 -31, 13 -31, 13 -20 C9 -24, 3 -23, 0 -20 C-3 -23, -9 -24, -13 -20 Z"
        fill={hairColor}
      />
      {o.hair === 'bob' && (
        <>
          <path d="M-14 -21 Q-16 -8 -10 -7 L-10 -20 Z" fill={hairColor} />
          <path d="M14 -21 Q16 -8 10 -7 L10 -20 Z" fill={hairColor} />
        </>
      )}

      {/* Eyes & Blush */}
      <circle cx="-4.5" cy="-18" r="1.6" fill="#2B211B" />
      <circle cx="4.5" cy="-18" r="1.6" fill="#2B211B" />
      <ellipse cx="-7.5" cy="-15" rx="2.3" ry="1.3" fill="#FF9EBB" opacity="0.7" />
      <ellipse cx="7.5" cy="-15" rx="2.3" ry="1.3" fill="#FF9EBB" opacity="0.7" />
      <path d="M-2 -14 Q0 -12 2 -14" stroke="#7F4F24" strokeWidth="1.3" fill="none" strokeLinecap="round" />

      {/* Accessories */}
      {o.acc === 'beret' && (
        <ellipse cx="2" cy="-30" rx="13" ry="5.5" transform="rotate(-10 2 -30)" fill="#E07A5F" />
      )}
      {o.acc === 'glasses' && (
        <g stroke="#3E362E" strokeWidth="1.2" fill="rgba(255,255,255,0.25)">
          <circle cx="-4.8" cy="-18" r="3.6" />
          <circle cx="4.8" cy="-18" r="3.6" />
          <line x1="-1.2" y1="-18" x2="1.2" y2="-18" />
        </g>
      )}
      {o.acc === 'bow' && (
        <g transform="translate(9, -29)">
          <polygon points="0,0 -5,-3 -5,3" fill="#FF6B8B" />
          <polygon points="0,0 5,-3 5,3" fill="#FF6B8B" />
          <circle cx="0" cy="0" r="1.8" fill="#FFF" />
        </g>
      )}
    </g>
  );
}

function PetSprite({ species, flip = false }) {
  return (
    <g transform={`scale(${flip ? -1 : 1}, 1)`} className="animate-walk-bob">
      <ellipse cx="0" cy="14" rx="13" ry="4" fill="rgba(0,0,0,0.16)" />
      {species === 'shiba' && (
        <>
          <ellipse cx="0" cy="4" rx="13" ry="10" fill="#F4A261" />
          <circle cx="6" cy="-5" r="9.5" fill="#F4A261" />
          <polygon points="1,-12 4,-20 8,-12" fill="#E76F51" />
          <polygon points="8,-12 12,-20 14,-11" fill="#E76F51" />
          <ellipse cx="8" cy="-3" rx="6" ry="4.5" fill="#FFFDF9" />
          <circle cx="5" cy="-6" r="1.4" fill="#2B211B" />
          <circle cx="11" cy="-6" r="1.4" fill="#2B211B" />
          <circle cx="9" cy="-3.5" r="1.6" fill="#2B211B" />
        </>
      )}
      {species === 'cat' && (
        <>
          <ellipse cx="0" cy="5" rx="12" ry="9" fill="#FFFDF9" />
          <ellipse cx="-3" cy="2" rx="6" ry="5" fill="#F4A261" />
          <circle cx="6" cy="-4" r="9" fill="#FFFDF9" />
          <polygon points="0,-10 2,-19 7,-11" fill="#F4A261" />
          <polygon points="7,-11 12,-19 14,-10" fill="#5A3A29" />
          <circle cx="4" cy="-5" r="1.4" fill="#2B211B" />
          <circle cx="10" cy="-5" r="1.4" fill="#2B211B" />
          <path d="M-12 3 Q-18 -6 -13 -10" stroke="#F4A261" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      )}
      {species === 'bunny' && (
        <>
          <ellipse cx="0" cy="5" rx="11" ry="9" fill="#FFFDF9" />
          <circle cx="5" cy="-4" r="8.5" fill="#FFFDF9" />
          <ellipse cx="1" cy="-14" rx="3" ry="8" transform="rotate(-15 1 -14)" fill="#FFFDF9" />
          <ellipse cx="8" cy="-14" rx="3" ry="8" transform="rotate(15 8 -14)" fill="#FFCAD4" />
          <circle cx="4" cy="-5" r="1.4" fill="#2B211B" />
          <circle cx="9" cy="-5" r="1.4" fill="#2B211B" />
          <circle cx="-11" cy="5" r="3.5" fill="#FFF" />
        </>
      )}
      {species === 'duck' && (
        <>
          <ellipse cx="0" cy="5" rx="12" ry="9" fill="#FFE66D" />
          <circle cx="6" cy="-5" r="8" fill="#FFE66D" />
          <ellipse cx="14" cy="-4" rx="4.5" ry="2.5" fill="#F4A261" />
          <circle cx="7" cy="-7" r="1.4" fill="#2B211B" />
        </>
      )}
      {species === 'fox' && (
        <>
          <ellipse cx="0" cy="5" rx="12" ry="9" fill="#E76F51" />
          <circle cx="6" cy="-4" r="9" fill="#E76F51" />
          <polygon points="0,-11 3,-20 7,-11" fill="#2B211B" />
          <polygon points="7,-11 11,-20 14,-11" fill="#2B211B" />
          <ellipse cx="7" cy="-2" rx="6" ry="4" fill="#FFFDF9" />
          <circle cx="9" cy="-5" r="1.4" fill="#2B211B" />
        </>
      )}
      {species === 'penguin' && (
        <>
          <ellipse cx="0" cy="3" rx="11" ry="12" fill="#3D405B" />
          <ellipse cx="2" cy="4" rx="7.5" ry="9" fill="#FFFDF9" />
          <polygon points="10,-3 16,-1 10,1" fill="#F4A261" />
          <circle cx="6" cy="-4" r="1.4" fill="#2B211B" />
        </>
      )}
    </g>
  );
}

function FacilitySprite({ type }) {
  switch (type) {
    case 'cafe':
      return (
        <g>
          <ellipse cx="0" cy="26" rx="34" ry="8" fill="rgba(0,0,0,0.16)" />
          <rect x="-26" y="-12" width="52" height="36" rx="4" fill="#E6CCB2" stroke="#7F5539" strokeWidth="2" />
          <polygon points="-32,-10 0,-34 32,-10" fill="#9C6644" />
          <rect x="-8" y="4" width="16" height="20" rx="2" fill="#7F5539" />
          <circle cx="16" cy="2" r="6" fill="#FFF3B0" stroke="#7F5539" strokeWidth="1.5" />
          <text x="0" y="-15" textAnchor="middle" fontSize="10" fill="#FFFDF9" fontWeight="bold">CAFE</text>
        </g>
      );
    case 'camp':
      return (
        <g>
          <ellipse cx="0" cy="24" rx="34" ry="8" fill="rgba(0,0,0,0.16)" />
          <polygon points="-30,22 0,-26 30,22" fill="#FAF0CA" stroke="#D4A373" strokeWidth="2" />
          <polygon points="-10,22 0,-4 10,22" fill="#588157" />
          <circle cx="0" cy="-29" r="3.5" fill="#E07A5F" />
        </g>
      );
    case 'flower':
      return (
        <g>
          <rect x="-28" y="6" width="56" height="14" rx="4" fill="#B08968" />
          {[-16, 0, 16].map((fx, i) => (
            <g key={i} transform={`translate(${fx}, 2)`}>
              <line x1="0" y1="4" x2="0" y2="-10" stroke="#588157" strokeWidth="2.5" />
              <circle cx="0" cy="-12" r="6.5" fill={i === 1 ? '#FFD166' : '#FFFDF9'} />
              <circle cx="0" cy="-12" r="2.8" fill="#E07A5F" />
            </g>
          ))}
        </g>
      );
    case 'lamp':
      return (
        <g>
          <ellipse cx="0" cy="26" rx="14" ry="4" fill="rgba(0,0,0,0.15)" />
          <rect x="-2.5" y="-22" width="5" height="48" fill="#3D405B" />
          <circle cx="0" cy="-27" r="14" fill="rgba(255, 224, 102, 0.35)" />
          <rect x="-7" y="-34" width="14" height="14" rx="4" fill="#FFE066" stroke="#3D405B" strokeWidth="2" />
        </g>
      );
    case 'bakery':
      return (
        <g>
          <ellipse cx="0" cy="26" rx="36" ry="8" fill="rgba(0,0,0,0.16)" />
          <rect x="-30" y="-12" width="60" height="34" rx="8" fill="#F4A261" stroke="#7F5539" strokeWidth="2" />
          <rect x="-22" y="-4" width="32" height="16" rx="3" fill="#FFFDF9" />
          <circle cx="-18" cy="23" r="6" fill="#2B211B" />
          <circle cx="18" cy="23" r="6" fill="#2B211B" />
          <text x="0" y="-16" textAnchor="middle" fontSize="11">🥐</text>
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx="0" cy="22" rx="28" ry="8" fill="#90E0EF" stroke="#0077B6" strokeWidth="2" />
          <path d="M0 16 L0 -4" stroke="#CAF0F8" strokeWidth="4" strokeLinecap="round" />
          <path d="M-12 2 Q0 -12 12 2" stroke="#CAF0F8" strokeWidth="2" fill="none" />
        </g>
      );
  }
}

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Parse room code from URL (?room=HILL-8826) or localStorage
  const initialRoomCode = useMemo(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlRoom = params.get('room')?.trim().toUpperCase();
      if (urlRoom) {
        localStorage.setItem('hillbestie_active_room', urlRoom);
        return urlRoom;
      }
      return localStorage.getItem('hillbestie_active_room') || 'HILL-8826';
    }
    return 'HILL-8826';
  }, []);

  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [currentUser, setCurrentUser] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('hillbestie_perspective') || 'me';
    }
    return 'me';
  });

  const [roomState, setRoomState] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem(`hillbestie_state_${initialRoomCode}`);
        if (cached) return JSON.parse(cached);
      } catch (_) {}
    }
    return createInitialRoomState();
  });

  const [activeTab, setActiveTab] = useState('hill');
  const [cloudStatus, setCloudStatus] = useState('local'); // 'connected' | 'local' | 'syncing'
  const [nowTick, setNowTick] = useState(() => new Date());

  // Camera & Map interaction states
  const [camera, setCamera] = useState({ x: -530, y: -40, zoom: 0.92 });
  const [autoWalkEnabled, setAutoWalkEnabled] = useState(true);
  const [draggingEntity, setDraggingEntity] = useState(null); // { kind: 'profile'|'pet'|'building', id }
  const [selectedPet, setSelectedPet] = useState(null);
  const longPressTimerRef = useRef(null);
  const panStartRef = useRef(null);
  const svgRef = useRef(null);

  // Weather & Day/Night per user city
  const [weatherInfo, setWeatherInfo] = useState({
    me: { temp: 23, code: 1, label: '晴時多雲', isDay: true },
    bestie: { temp: 21, code: 2, label: '微風清朗', isDay: true },
  });

  // Modals & UI inputs
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [customRoomInput, setCustomRoomInput] = useState(initialRoomCode);
  const [copiedLink, setCopiedLink] = useState(false);

  const [showCloudSetupModal, setShowCloudSetupModal] = useState(false);
  const [supabaseUrlInput, setSupabaseUrlInput] = useState(() => getSupabaseConfig().url || DEFAULT_SUPABASE_URL);
  const [supabaseKeyInput, setSupabaseKeyInput] = useState(() => getSupabaseConfig().anonKey || '');

  const [editingProfileRole, setEditingProfileRole] = useState(null); // 'me' | 'bestie' | null
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const [citySearchResults, setCitySearchResults] = useState([]);
  const [searchingCity, setSearchingCity] = useState(false);

  // Dress-up target
  const [dressupTarget, setDressupTarget] = useState('me');

  // Custom Temp Task Form
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskFacility, setNewTaskFacility] = useState('bakery');
  const [newTaskPet, setNewTaskPet] = useState('none');

  // Firestation Poll Form
  const [newPollQuestion, setNewPollQuestion] = useState('');
  const [newPollOpt1, setNewPollOpt1] = useState('');
  const [newPollOpt2, setNewPollOpt2] = useState('');

  // Handwritten Gossip Newspaper Form
  const [gossipTitle, setGossipTitle] = useState('');
  const [gossipContent, setGossipContent] = useState('');
  const [gossipStatus, setGossipStatus] = useState('hot');

  // Collaborative 24h Drawing Canvas
  const canvasElemRef = useRef(null);
  const [brushColor, setBrushColor] = useState('#3E362E');
  const [brushSize, setBrushSize] = useState(4);
  const [isEraser, setIsEraser] = useState(false);
  const currentStrokeRef = useRef(null);

  // Nature White Noise & ASMR Voice Chat
  const soundEngineRef = useRef(null);
  if (!soundEngineRef.current && typeof window !== 'undefined') {
    soundEngineRef.current = new AmbientSoundEngine();
  }
  const [activeNoise, setActiveNoise] = useState(null);
  const [noiseVolume, setNoiseVolume] = useState(0.35);

  const [asmrCallActive, setAsmrCallActive] = useState(false);
  const [asmrMuted, setAsmrMuted] = useState(false);
  const [whisperBoost, setWhisperBoost] = useState(true);
  const [peerConnStatus, setPeerConnStatus] = useState('尚未連線');
  const [micLevel, setMicLevel] = useState(0);
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const audioMeterIntervalRef = useRef(null);

  // Sync guard refs
  const isRemoteSyncRef = useRef(false);
  const pushTimeoutRef = useRef(null);

  // ==========================================================================
  // 6. STATE UPDATE & SUPABASE REALTIME SYNC
  // ==========================================================================

  const pushStateToCloud = useCallback(
    async (nextState) => {
      try {
        localStorage.setItem(`hillbestie_state_${roomCode}`, JSON.stringify(nextState));
      } catch (_) {}

      const supabase = getSupabaseClient();
      if (!supabase) {
        setCloudStatus('local');
        return;
      }

      setCloudStatus('syncing');
      const { error } = await supabase.from('rooms').upsert(
        {
          id: roomCode,
          state: nextState,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      setCloudStatus(error ? 'local' : 'connected');
    },
    [roomCode]
  );

  const updateRoomState = useCallback(
    (updater) => {
      setRoomState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (!isRemoteSyncRef.current) {
          if (pushTimeoutRef.current) clearTimeout(pushTimeoutRef.current);
          pushTimeoutRef.current = setTimeout(() => {
            pushStateToCloud(next);
          }, 120);
        }
        return next;
      });
    },
    [pushStateToCloud]
  );

  // Initial fetch & Realtime subscription when roomCode or Supabase config changes
  useEffect(() => {
    let channel = null;
    let cancelled = false;

    async function initRoomSync() {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setCloudStatus('local');
        return;
      }

      setCloudStatus('syncing');
      const { data, error } = await supabase
        .from('rooms')
        .select('state')
        .eq('id', roomCode)
        .maybeSingle();

      if (cancelled) return;

      if (!error && data?.state) {
        isRemoteSyncRef.current = true;
        setRoomState((prev) => ({ ...createInitialRoomState(), ...prev, ...data.state }));
        setTimeout(() => {
          isRemoteSyncRef.current = false;
        }, 80);
        setCloudStatus('connected');
      } else if (!error && !data) {
        // Brand new room code: initialize in Supabase
        const fresh = createInitialRoomState();
        setRoomState(fresh);
        await supabase.from('rooms').upsert({
          id: roomCode,
          state: fresh,
          updated_at: new Date().toISOString(),
        });
        if (!cancelled) setCloudStatus('connected');
      } else {
        setCloudStatus('local');
      }

      channel = supabase
        .channel(`room-sync-${roomCode}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'rooms',
            filter: `id=eq.${roomCode}`,
          },
          (payload) => {
            if (payload.new?.state) {
              isRemoteSyncRef.current = true;
              setRoomState((prev) => ({
                ...createInitialRoomState(),
                ...prev,
                ...payload.new.state,
              }));
              setCloudStatus('connected');
              setTimeout(() => {
                isRemoteSyncRef.current = false;
              }, 80);
            }
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            setCloudStatus('connected');
          }
        });
    }

    initRoomSync();

    return () => {
      cancelled = true;
      const supabase = getSupabaseClient();
      if (supabase && channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [roomCode, showCloudSetupModal]);

  // ==========================================================================
  // 7. CLOCK, 00:00 HABIT RESET, 03:00 AM GOSSIP RESET & 24H CANVAS EXPIRY
  // ==========================================================================

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setNowTick(now);

      const todayStr = getLocalDateStr(now);
      const gossipDayStr = getLogicalDay3AM(now);
      const nowMs = now.getTime();

      setRoomState((prev) => {
        let changed = false;
        let next = { ...prev };

        // 1. 00:00 Midnight habit & building reset
        if (prev.lastDate !== todayStr) {
          changed = true;
          next.lastDate = todayStr;
          next.streakDays = (prev.streakDays || 1) + 1;
          next.buildings = [];
          next.pets = INITIAL_PETS;
          next.tasks = (prev.tasks || DEFAULT_TASKS).map((t) => ({ ...t, is_completed: false }));
        }

        // 2. 03:00 AM Daily Gossip Newspaper Reset
        if (prev.gossipDay !== gossipDayStr) {
          changed = true;
          next.gossipDay = gossipDayStr;
          next.gossipNews = [];
        }

        // 3. 24-hour Canvas auto-clear
        if (prev.canvasData?.createdAt && nowMs - prev.canvasData.createdAt >= 24 * 60 * 60 * 1000) {
          changed = true;
          next.canvasData = { createdAt: nowMs, strokes: [] };
        }

        if (changed) {
          pushStateToCloud(next);
          return next;
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [pushStateToCloud]);

  // Trigger co-listened ASMR sound when remote friend taps a trigger
  const lastAsmrIdRef = useRef(null);
  useEffect(() => {
    if (
      roomState.asmrEvent?.id &&
      roomState.asmrEvent.id !== lastAsmrIdRef.current &&
      Date.now() - roomState.asmrEvent.ts < 5000
    ) {
      lastAsmrIdRef.current = roomState.asmrEvent.id;
      soundEngineRef.current?.playAsmrTrigger(roomState.asmrEvent.triggerId);
    }
  }, [roomState.asmrEvent]);

  // ==========================================================================
  // 8. GLOBAL CITY WEATHER FETCH (Open-Meteo Free API)
  // ==========================================================================

  const fetchCityWeather = useCallback(async (role, lat, lon) => {
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&timezone=auto`
      );
      const json = await res.json();
      if (json?.current) {
        const code = json.current.weather_code;
        let label = '晴朗舒適';
        if ([1, 2, 3].includes(code)) label = '晴時多雲';
        else if ([45, 48].includes(code)) label = '薄霧朦朧';
        else if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) label = '細雨綿綿';
        else if ([71, 73, 75, 77, 85, 86].includes(code)) label = '雪花紛飛';
        else if ([95, 96, 99].includes(code)) label = '雷陣雨';

        setWeatherInfo((prev) => ({
          ...prev,
          [role]: {
            temp: Math.round(json.current.temperature_2m),
            code,
            label,
            isDay: json.current.is_day === 1,
          },
        }));
      }
    } catch (_) {}
  }, []);

  useEffect(() => {
    const meProf = roomState.profiles?.me;
    const beProf = roomState.profiles?.bestie;
    if (meProf?.lat && meProf?.lon) fetchCityWeather('me', meProf.lat, meProf.lon);
    if (beProf?.lat && beProf?.lon) fetchCityWeather('bestie', beProf.lat, beProf.lon);
  }, [
    roomState.profiles?.me?.lat,
    roomState.profiles?.me?.lon,
    roomState.profiles?.bestie?.lat,
    roomState.profiles?.bestie?.lon,
    fetchCityWeather,
  ]);

  const handleSearchCity = async (q) => {
    setCitySearchQuery(q);
    if (q.trim().length < 1) {
      setCitySearchResults([]);
      return;
    }
    setSearchingCity(true);
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=6&language=zh&format=json`
      );
      const data = await res.json();
      setCitySearchResults(data?.results || []);
    } catch (_) {
      setCitySearchResults([]);
    } finally {
      setSearchingCity(false);
    }
  };

  // ==========================================================================
  // 9. AUTONOMOUS CHARACTER & PET WALKING + LONG-PRESS REPOSITIONING
  // ==========================================================================

  useEffect(() => {
    if (!autoWalkEnabled || draggingEntity) return;
    const walkInterval = setInterval(() => {
      setRoomState((prev) => {
        const moveRandomly = (pos, dir) => {
          if (Math.random() < 0.25) return { pos, dir }; // pause briefly
          let nextDir = Math.random() < 0.15 ? -dir : dir;
          const step = (10 + Math.random() * 16) * nextDir;
          let nx = pos.x + step;
          if (nx < 110) {
            nx = 120;
            nextDir = 1;
          } else if (nx > WORLD_WIDTH - 110) {
            nx = WORLD_WIDTH - 120;
            nextDir = -1;
          }
          const ny = getGroundYAtX(nx) + (Math.random() * 14 - 7);
          return { pos: { x: Math.round(nx), y: Math.round(ny) }, dir: nextDir };
        };

        const meMoved = moveRandomly(
          prev.profiles.me.pos || { x: 875, y: 475 },
          prev.profiles.me.dir || 1
        );
        const bestieMoved = moveRandomly(
          prev.profiles.bestie.pos || { x: 945, y: 475 },
          prev.profiles.bestie.dir || -1
        );

        const nextPets = (prev.pets || INITIAL_PETS).map((pet) => {
          const moved = moveRandomly({ x: pet.x, y: pet.y }, pet.dir || 1);
          return { ...pet, x: moved.pos.x, y: moved.pos.y, dir: moved.dir };
        });

        return {
          ...prev,
          profiles: {
            ...prev.profiles,
            me: { ...prev.profiles.me, pos: meMoved.pos, dir: meMoved.dir },
            bestie: { ...prev.profiles.bestie, pos: bestieMoved.pos, dir: bestieMoved.dir },
          },
          pets: nextPets,
        };
      });
    }, 2200);

    return () => clearInterval(walkInterval);
  }, [autoWalkEnabled, draggingEntity]);

  const clientToWorldCoords = (clientX, clientY) => {
    if (!svgRef.current) return { x: 900, y: 460 };
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 800 / rect.width;
    const scaleY = 520 / rect.height;
    const viewX = (clientX - rect.left) * scaleX;
    const viewY = (clientY - rect.top) * scaleY;
    const worldX = Math.max(80, Math.min(WORLD_WIDTH - 80, (viewX - camera.x) / camera.zoom));
    const worldY = Math.max(260, Math.min(WORLD_HEIGHT - 80, (viewY - camera.y) / camera.zoom));
    return { x: Math.round(worldX), y: Math.round(worldY) };
  };

  const handleEntityPointerDown = (e, kind, id) => {
    e.stopPropagation();
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      setDraggingEntity({ kind, id });
    }, 320);
  };

  const handleSvgPointerDown = (e) => {
    if (draggingEntity) return;
    panStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      camX: camera.x,
      camY: camera.y,
    };
  };

  const handleSvgPointerMove = (e) => {
    if (draggingEntity) {
      const pt = clientToWorldCoords(e.clientX, e.clientY);
      setRoomState((prev) => {
        if (draggingEntity.kind === 'profile') {
          const role = draggingEntity.id;
          return {
            ...prev,
            profiles: {
              ...prev.profiles,
              [role]: { ...prev.profiles[role], pos: pt },
            },
          };
        }
        if (draggingEntity.kind === 'pet') {
          return {
            ...prev,
            pets: prev.pets.map((p) => (p.id === draggingEntity.id ? { ...p, x: pt.x, y: pt.y } : p)),
          };
        }
        if (draggingEntity.kind === 'building') {
          return {
            ...prev,
            buildings: prev.buildings.map((b) =>
              b.id === draggingEntity.id ? { ...b, pos: pt } : b
            ),
          };
        }
        return prev;
      });
      return;
    }

    if (!panStartRef.current) return;
    const dx = e.clientX - panStartRef.current.startX;
    const dy = e.clientY - panStartRef.current.startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
    }
    const minX = 800 - WORLD_WIDTH * camera.zoom;
    const minY = 520 - WORLD_HEIGHT * camera.zoom;
    setCamera((prev) => ({
      ...prev,
      x: Math.max(minX, Math.min(0, panStartRef.current.camX + dx)),
      y: Math.max(minY, Math.min(0, panStartRef.current.camY + dy)),
    }));
  };

  const handleSvgPointerUp = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (draggingEntity) {
      setDraggingEntity(null);
      // Persist moved coordinates to Supabase
      setRoomState((latest) => {
        pushStateToCloud(latest);
        return latest;
      });
    }
    panStartRef.current = null;
  };

  const jumpToBiome = (biomeX) => {
    const targetCamX = Math.max(
      800 - WORLD_WIDTH * camera.zoom,
      Math.min(0, 400 - biomeX * camera.zoom)
    );
    setCamera((prev) => ({ ...prev, x: targetCamX }));
  };

  // ==========================================================================
  // 10. TASKS, DRESS-UP, FIRESTATION, GOSSIP NEWSPAPER HANDLERS
  // ==========================================================================

  const toggleTaskComplete = (taskId) => {
    updateRoomState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      const nextDone = !target.is_completed;
      const nextTasks = prev.tasks.map((t) =>
        t.id === taskId ? { ...t, is_completed: nextDone } : t
      );

      let nextBuildings = [...(prev.buildings || [])];
      let nextPets = [...(prev.pets || INITIAL_PETS)];

      if (nextDone) {
        if (!nextBuildings.some((b) => b.taskId === taskId)) {
          nextBuildings.push({
            id: `bld-${taskId}-${Date.now()}`,
            taskId,
            type: target.reward_type,
            name: target.reward_name,
            pos: target.reward_pos || { x: 880 + Math.random() * 140, y: 430 },
          });
        }
        if (target.reward_pet && !nextPets.some((p) => p.id === target.reward_pet.id)) {
          nextPets.push(target.reward_pet);
        }
      } else {
        nextBuildings = nextBuildings.filter((b) => b.taskId !== taskId);
        if (target.reward_pet) {
          nextPets = nextPets.filter((p) => p.id !== target.reward_pet.id);
        }
      }

      return {
        ...prev,
        tasks: nextTasks,
        buildings: nextBuildings,
        pets: nextPets,
      };
    });
  };

  const handleAddTempTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const fac = FACILITY_PRESETS.find((f) => f.type === newTaskFacility) || FACILITY_PRESETS[0];
    const petPreset = PET_PRESETS.find((p) => p.species === newTaskPet);
    const id = `task-custom-${Date.now()}`;

    const rewardPet =
      petPreset && petPreset.species !== 'none'
        ? {
            id: `pet-${Date.now()}`,
            species: petPreset.species,
            name: petPreset.name.split('（')[0],
            x: 860 + Math.round(Math.random() * 160),
            y: 520,
            dir: 1,
            source: `完成「${newTaskTitle.trim()}」解鎖`,
            quote: '耶！謝謝你們完成今天的小任務！',
          }
        : null;

    updateRoomState((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          id,
          category: 'temp',
          title: newTaskTitle.trim(),
          is_completed: false,
          reward_type: fac.type,
          reward_name: fac.name,
          reward_pos: {
            x: 760 + Math.round(Math.random() * 320),
            y: 415 + Math.round(Math.random() * 30),
          },
          reward_pet: rewardPet,
        },
      ],
    }));
    setNewTaskTitle('');
  };

  const handleUpdateOutfit = (role, key, value) => {
    const profile = roomState.profiles[role];
    if (role !== currentUser && !profile.allow_dressup) return;
    updateRoomState((prev) => ({
      ...prev,
      profiles: {
        ...prev.profiles,
        [role]: {
          ...prev.profiles[role],
          outfit: {
            ...prev.profiles[role].outfit,
            [key]: value,
          },
        },
      },
    }));
  };

  const handleAddGossip = (e) => {
    e.preventDefault();
    if (!gossipTitle.trim() || !gossipContent.trim()) return;
    const authorName = roomState.profiles[currentUser]?.nickname || (currentUser === 'me' ? '小蓁' : '阿涵');
    const newItem = {
      id: `gossip-${Date.now()}`,
      title: gossipTitle.trim(),
      content: gossipContent.trim(),
      status: gossipStatus,
      author: authorName,
      createdAt: Date.now(),
    };
    updateRoomState((prev) => ({
      ...prev,
      gossipNews: [newItem, ...(prev.gossipNews || [])],
    }));
    setGossipTitle('');
    setGossipContent('');
  };

  const handleCycleGossipStatus = (newsId, nextStatusId) => {
    updateRoomState((prev) => ({
      ...prev,
      gossipNews: (prev.gossipNews || []).map((item) =>
        item.id === newsId ? { ...item, status: nextStatusId } : item
      ),
    }));
  };

  // ==========================================================================
  // 11. 24-HOUR COLLABORATIVE CANVAS RENDER & EXPORT
  // ==========================================================================

  useEffect(() => {
    const canvas = canvasElemRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, w, h);

    // Subtle paper grid dots
    ctx.fillStyle = '#E6DEC8';
    for (let gx = 24; gx < w; gx += 28) {
      for (let gy = 24; gy < h; gy += 28) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const strokes = roomState.canvasData?.strokes || [];
    strokes.forEach((stroke) => {
      if (!stroke.points || stroke.points.length < 1) return;
      ctx.save();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      stroke.points.forEach((pt, i) => {
        const px = pt.x * w;
        const py = pt.y * h;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();
    });
  }, [roomState.canvasData, activeTab]);

  const getNormalizedCanvasPt = (e) => {
    const canvas = canvasElemRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handleCanvasPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormalizedCanvasPt(e);
    currentStrokeRef.current = {
      id: `st-${Date.now()}-${Math.random()}`,
      color: isEraser ? '#FFFDF9' : brushColor,
      size: isEraser ? brushSize * 3 : brushSize,
      points: [pt],
    };
  };

  const handleCanvasPointerMove = (e) => {
    if (!currentStrokeRef.current) return;
    const pt = getNormalizedCanvasPt(e);
    currentStrokeRef.current.points.push(pt);

    // Immediate local draw feedback
    const canvas = canvasElemRef.current;
    const ctx = canvas.getContext('2d');
    const pts = currentStrokeRef.current.points;
    if (pts.length >= 2) {
      const p1 = pts[pts.length - 2];
      const p2 = pts[pts.length - 1];
      ctx.save();
      ctx.strokeStyle = currentStrokeRef.current.color;
      ctx.lineWidth = currentStrokeRef.current.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
      ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
      ctx.stroke();
      ctx.restore();
    }
  };

  const handleCanvasPointerUp = () => {
    if (!currentStrokeRef.current) return;
    const finished = currentStrokeRef.current;
    currentStrokeRef.current = null;
    updateRoomState((prev) => ({
      ...prev,
      canvasData: {
        createdAt: prev.canvasData?.createdAt || Date.now(),
        strokes: [...(prev.canvasData?.strokes || []), finished],
      },
    }));
  };

  const handleExportCanvasToPhone = async () => {
    const srcCanvas = canvasElemRef.current;
    if (!srcCanvas) return;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 1080;
    exportCanvas.height = 1080;
    const ctx = exportCanvas.getContext('2d');

    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, 1080, 1080);
    ctx.drawImage(srcCanvas, 0, 0, 1080, 1080);

    // Cute HillBestie Stamp
    ctx.fillStyle = 'rgba(250, 246, 238, 0.9)';
    ctx.fillRect(24, 1012, 430, 44);
    ctx.fillStyle = '#5A4A3F';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(
      `HillBestie · ${roomState.profiles.me.nickname} & ${roomState.profiles.bestie.nickname} (${getLocalDateStr()})`,
      40,
      1041
    );

    exportCanvas.toBlob(async (blob) => {
      if (!blob) return;
      const filename = `HillBestie-Canvas-${getLocalDateStr()}.png`;
      const file = new File([blob], filename, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'HillBestie 雙人塗鴉畫作',
          });
          return;
        } catch (_) {}
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  // ==========================================================================
  // 12. REAL-TIME ASMR VOICE CALL (PeerJS WebRTC + Whisper Filter)
  // ==========================================================================

  const stopAsmrCall = useCallback(() => {
    if (audioMeterIntervalRef.current) {
      clearInterval(audioMeterIntervalRef.current);
      audioMeterIntervalRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (peerRef.current) {
      try {
        peerRef.current.destroy();
      } catch (_) {}
      peerRef.current = null;
    }
    setAsmrCallActive(false);
    setPeerConnStatus('已結束通話');
    setMicLevel(0);
  }, []);

  useEffect(() => {
    return () => stopAsmrCall();
  }, [stopAsmrCall]);

  const startAsmrCall = async () => {
    try {
      setPeerConnStatus('正在開啟 ASMR 麥克風...');
      const rawStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false, // 保留細膩 ASMR 耳語細節
          autoGainControl: true,
        },
      });

      // Web Audio ASMR Warmth & Presence Chain
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const actx = new AudioCtx();
      const source = actx.createMediaStreamSource(rawStream);

      const warmthFilter = actx.createBiquadFilter();
      warmthFilter.type = 'lowshelf';
      warmthFilter.frequency.value = 220;
      warmthFilter.gain.value = whisperBoost ? 5 : 1;

      const airFilter = actx.createBiquadFilter();
      airFilter.type = 'highshelf';
      airFilter.frequency.value = 4500;
      airFilter.gain.value = whisperBoost ? 6 : 2;

      const dest = actx.createMediaStreamDestination();
      const analyser = actx.createAnalyser();
      analyser.fftSize = 256;

      source.connect(warmthFilter);
      warmthFilter.connect(airFilter);
      airFilter.connect(analyser);
      airFilter.connect(dest);

      const processedStream = dest.stream;
      localStreamRef.current = rawStream;
      setAsmrCallActive(true);
      setAsmrMuted(false);

      // Voice level visualizer
      const dataArr = new Uint8Array(analyser.frequencyBinCount);
      audioMeterIntervalRef.current = setInterval(() => {
        analyser.getByteFrequencyData(dataArr);
        const avg = dataArr.reduce((a, b) => a + b, 0) / dataArr.length;
        setMicLevel(Math.min(100, Math.round(avg * 2.2)));
      }, 90);

      // Connect via PeerJS
      const cleanRoom = roomCode.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const myPeerId = `hb-${cleanRoom}-${currentUser}`;
      const partnerRole = currentUser === 'me' ? 'bestie' : 'me';
      const partnerPeerId = `hb-${cleanRoom}-${partnerRole}`;

      const peer = new Peer(myPeerId, { debug: 0 });
      peerRef.current = peer;

      peer.on('open', () => {
        setPeerConnStatus(`已上線，正在呼叫${roomState.profiles[partnerRole]?.nickname || '閨蜜'}...`);
        const call = peer.call(partnerPeerId, processedStream);
        if (call) {
          call.on('stream', (remoteStream) => {
            if (remoteAudioRef.current) {
              remoteAudioRef.current.srcObject = remoteStream;
              remoteAudioRef.current.play().catch(() => {});
            }
            setPeerConnStatus(`🎧 雙人 ASMR 即時連線中`);
          });
        }
      });

      peer.on('call', (incomingCall) => {
        incomingCall.answer(processedStream);
        incomingCall.on('stream', (remoteStream) => {
          if (remoteAudioRef.current) {
            remoteAudioRef.current.srcObject = remoteStream;
            remoteAudioRef.current.play().catch(() => {});
          }
          setPeerConnStatus(`🎧 雙人 ASMR 即時連線中`);
        });
      });

      peer.on('error', () => {
        setPeerConnStatus('🎧 ASMR 麥克風已就緒（等待對方進入通話或單人測試中）');
      });
    } catch (err) {
      setPeerConnStatus('請允許瀏覽器麥克風權限以使用 ASMR 語音通話');
    }
  };

  const toggleMuteMic = () => {
    if (!localStreamRef.current) return;
    const nextMute = !asmrMuted;
    localStreamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !nextMute;
    });
    setAsmrMuted(nextMute);
  };

  // ==========================================================================
  // 13. SHARE ROOM LINK & SWITCH ROOM
  // ==========================================================================

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return `https://hillbestie.vercel.app/?room=${roomCode}`;
    const url = new URL(window.location.href);
    url.searchParams.set('room', roomCode);
    return url.toString();
  }, [roomCode]);

  const handleSwitchRoom = (targetCode) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setRoomCode(clean);
    setCustomRoomInput(clean);
    localStorage.setItem('hillbestie_active_room', clean);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('room', clean);
      window.history.replaceState({}, '', url.toString());
    }
    setShowInviteModal(false);
  };

  const handleGenerateRandomRoom = () => {
    const rand = `HILL-${Math.floor(1000 + Math.random() * 9000)}`;
    handleSwitchRoom(rand);
  };

  const handleCopyShareLink = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'HillBestie 雙人閨蜜小山丘邀請',
          text: `快來加入我們的專屬小山丘（房間代碼：${roomCode}）！`,
          url: shareUrl,
        });
        return;
      }
    } catch (_) {}

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch (_) {}
  };

  // ==========================================================================
  // 14. RENDER
  // ==========================================================================

  const meProf = roomState.profiles.me;
  const bestieProf = roomState.profiles.bestie;
  const partnerRole = currentUser === 'me' ? 'bestie' : 'me';

  return (
    <div className="min-h-screen max-w-2xl mx-auto bg-[#FAF6EE] flex flex-col shadow-xl border-x border-amber-900/10 pb-20">
      {/* Hidden audio element for WebRTC remote ASMR stream */}
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      {/* ==================================================================== */}
      {/* TOP GLOBAL STATUS BAR (Header)                                       */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-30 bg-[#FAF6EE]/95 backdrop-blur-md border-b border-amber-900/10 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg tracking-tight text-[#4A3B32] flex items-center gap-1">
              ⛰️ HillBestie
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300/70">
              🔥 連續 {roomState.streakDays || 1} 天
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowInviteModal(true)}
              className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition flex items-center gap-1 shadow-sm"
            >
              <Share2 className="w-3 h-3" /> 邀請閨蜜
            </button>

            <button
              onClick={() => {
                const nextRole = currentUser === 'me' ? 'bestie' : 'me';
                setCurrentUser(nextRole);
                localStorage.setItem('hillbestie_perspective', nextRole);
              }}
              className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#EFE6D5] text-[#4A3B32] border border-amber-900/15 hover:bg-amber-200/70 transition"
            >
              視角：{roomState.profiles[currentUser]?.nickname}
            </button>
          </div>
        </div>

        {/* Sub-status bar: Reset countdowns + Cloud connection status */}
        <div className="flex items-center justify-between text-[11px] text-stone-600 mt-1.5 pt-1 border-t border-amber-900/5">
          <div className="flex items-center gap-2.5">
            <span>🌙 零點重置 {getCountdownToMidnight(nowTick)}</span>
            <span>📰 03:00清零 {getCountdownTo3AM(nowTick)}</span>
          </div>

          <button
            onClick={() => setShowCloudSetupModal(true)}
            className="flex items-center gap-1 font-medium hover:underline"
            title="點擊設定或查看 Supabase 雲端同步金鑰"
          >
            {cloudStatus === 'connected' ? (
              <span className="text-emerald-700 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                雲端同步中 ({roomCode})
              </span>
            ) : (
              <span className="text-amber-700 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                本機模式 · 點此連雲端
              </span>
            )}
          </button>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* DUAL REAL-TIME PROFILE CARDS                                         */}
      {/* ==================================================================== */}
      <section className="grid grid-cols-2 gap-2.5 px-3 py-2.5 bg-[#F4EDE0]/70 border-b border-amber-900/10">
        {(['me', 'bestie']).map((role) => {
          const prof = roomState.profiles[role];
          const w = weatherInfo[role];
          const isMeView = currentUser === role;
          return (
            <div
              key={role}
              onClick={() => {
                setEditingProfileRole(role);
                setCitySearchQuery(prof.cityDisplay || prof.city || '');
                setCitySearchResults([]);
              }}
              className={`cursor-pointer rounded-2xl p-2.5 transition border ${
                isMeView
                  ? 'bg-white border-emerald-400/80 shadow-sm'
                  : 'bg-white/80 border-amber-900/10 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-base">{role === 'me' ? '🌷' : '🌿'}</span>
                  <span className="font-bold text-sm text-[#3E362E] truncate">{prof.nickname}</span>
                  {isMeView && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 shrink-0">
                      我
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-stone-600 flex items-center gap-0.5 shrink-0 bg-sky-50 px-1.5 py-0.5 rounded-full border border-sky-200/70">
                  {w.isDay ? <Sun className="w-3 h-3 text-amber-500" /> : <Moon className="w-3 h-3 text-indigo-500" />}
                  {prof.cityDisplay || prof.city} {w.temp}°
                </span>
              </div>
              <p className="text-xs text-stone-600 mt-1 line-clamp-1">{prof.mood}</p>
            </div>
          );
        })}
      </section>

      {/* ==================================================================== */}
      {/* MAIN STAGE CONTENT                                                   */}
      {/* ==================================================================== */}
      <main className="flex-1 px-3 py-3">
        {/* ------------------------------------------------------------------ */}
        {/* TAB 1: FIVE-BIOME HILLTOP SANDBOX                                  */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'hill' && (
          <div className="space-y-2.5">
            {/* Biome Quick-Jump Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {BIOMES.map((b) => (
                <button
                  key={b.id}
                  onClick={() => jumpToBiome(b.x)}
                  className="shrink-0 text-xs px-2.5 py-1 rounded-full bg-white border border-amber-900/15 text-[#4A3B32] hover:bg-amber-100/70 transition shadow-2xs"
                >
                  {b.label}
                </button>
              ))}
            </div>

            {/* Interactive SVG World Container */}
            <div className="relative rounded-3xl overflow-hidden border-2 border-amber-900/15 shadow-md bg-sky-100 select-none touch-none">
              {/* Top Floating Sky Weather Badges */}
              <div className="absolute top-2.5 inset-x-2.5 z-10 flex items-center justify-between pointer-events-none">
                <div className="px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-sm text-[11px] font-medium text-stone-700 shadow-xs flex items-center gap-1">
                  <span>{meProf.nickname} · {meProf.cityDisplay || meProf.city}</span>
                  <span>{weatherInfo.me.label} {weatherInfo.me.temp}°C</span>
                  <span>{weatherInfo.me.isDay ? '☀️' : '🌙✨'}</span>
                </div>
                <div className="px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-sm text-[11px] font-medium text-stone-700 shadow-xs flex items-center gap-1">
                  <span>{bestieProf.nickname} · {bestieProf.cityDisplay || bestieProf.city}</span>
                  <span>{weatherInfo.bestie.label} {weatherInfo.bestie.temp}°C</span>
                  <span>{weatherInfo.bestie.isDay ? '☀️' : '🌙✨'}</span>
                </div>
              </div>

              {/* Camera & Walk Controls */}
              <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
                <button
                  onClick={() => setAutoWalkEnabled((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-medium shadow backdrop-blur-sm border ${
                    autoWalkEnabled
                      ? 'bg-emerald-600/90 text-white border-emerald-500'
                      : 'bg-white/90 text-stone-700 border-stone-200'
                  }`}
                >
                  {autoWalkEnabled ? '🐾 自由散步中' : '⏸️ 散步已暫停'}
                </button>
                <button
                  onClick={() => setCamera((c) => ({ ...c, zoom: Math.min(1.45, +(c.zoom + 0.15).toFixed(2)) }))}
                  className="p-1.5 rounded-full bg-white/90 text-stone-700 shadow border border-stone-200"
                  aria-label="放大"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCamera((c) => ({ ...c, zoom: Math.max(0.55, +(c.zoom - 0.15).toFixed(2)) }))}
                  className="p-1.5 rounded-full bg-white/90 text-stone-700 shadow border border-stone-200"
                  aria-label="縮小"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCamera({ x: -530, y: -40, zoom: 0.92 })}
                  className="p-1.5 rounded-full bg-white/90 text-stone-700 shadow border border-stone-200"
                  aria-label="重置視角"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Long-press hint pill */}
              <div className="absolute bottom-3 left-3 z-10 pointer-events-none">
                <span className="text-[10px] px-2 py-1 rounded-full bg-black/45 text-white backdrop-blur-xs">
                  {draggingEntity ? '✨ 拖曳中，放開即可定位！' : '👆 單指拖曳漫遊 · 長按角色/寵物/建築可搬家'}
                </span>
              </div>

              <svg
                ref={svgRef}
                viewBox="0 0 800 520"
                className="w-full h-[380px] sm:h-[430px] block cursor-grab active:cursor-grabbing"
                onPointerDown={handleSvgPointerDown}
                onPointerMove={handleSvgPointerMove}
                onPointerUp={handleSvgPointerUp}
                onPointerCancel={handleSvgPointerUp}
              >
                <defs>
                  {/* Left Sky Gradient (Me City) */}
                  <linearGradient id="skyLeft" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={weatherInfo.me.isDay ? '#8ECAE6' : '#0B132B'} />
                    <stop offset="100%" stopColor={weatherInfo.me.isDay ? '#E0F7FA' : '#1C2541'} />
                  </linearGradient>
                  {/* Right Sky Gradient (Bestie City) */}
                  <linearGradient id="skyRight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={weatherInfo.bestie.isDay ? '#A2D2FF' : '#101828'} />
                    <stop offset="100%" stopColor={weatherInfo.bestie.isDay ? '#FFE5EC' : '#232946'} />
                  </linearGradient>
                  {/* Soft Center Sky Blend */}
                  <linearGradient id="skyBlend" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={weatherInfo.me.isDay ? '#BAE6FD' : '#16213E'} stopOpacity="0.9" />
                    <stop offset="100%" stopColor={weatherInfo.bestie.isDay ? '#FBCFE8' : '#1E2749'} stopOpacity="0.9" />
                  </linearGradient>
                  {/* Biome Ground Gradients */}
                  <linearGradient id="snowHill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="100%" stopColor="#DCEEFB" />
                  </linearGradient>
                  <linearGradient id="lakeHill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#80ED99" />
                    <stop offset="100%" stopColor="#38A3A5" />
                  </linearGradient>
                  <linearGradient id="centerHill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A7C957" />
                    <stop offset="100%" stopColor="#6A994E" />
                  </linearGradient>
                  <linearGradient id="desertHill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F6BD60" />
                    <stop offset="100%" stopColor="#E09F3E" />
                  </linearGradient>
                  <linearGradient id="volcanoHill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4A4E69" />
                    <stop offset="100%" stopColor="#22223B" />
                  </linearGradient>
                </defs>

                <g transform={`translate(${camera.x}, ${camera.y}) scale(${camera.zoom})`}>
                  {/* ==================== SPLIT SKY ==================== */}
                  <rect x="0" y="0" width="900" height="540" fill="url(#skyLeft)" />
                  <rect x="900" y="0" width="900" height="540" fill="url(#skyRight)" />
                  <rect x="830" y="0" width="140" height="540" fill="url(#skyBlend)" />

                  {/* Left Sky Celestial & Weather (Me) */}
                  {weatherInfo.me.isDay ? (
                    <g>
                      <circle cx="480" cy="110" r="36" fill="#FFD166" opacity="0.9" />
                      <g className="animate-cloud" fill="#FFFFFF" opacity="0.85">
                        <ellipse cx="620" cy="120" rx="45" ry="18" />
                        <ellipse cx="655" cy="115" rx="32" ry="15" />
                      </g>
                    </g>
                  ) : (
                    <g>
                      <circle cx="480" cy="105" r="24" fill="#FEF08A" />
                      <circle cx="490" cy="98" r="20" fill="#0B132B" />
                      {/* Left Night Constellation & Stars */}
                      <polyline
                        points="540,85 595,115 650,90 705,130 760,95"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="1.2"
                        fill="none"
                      />
                      {[
                        [540, 85], [595, 115], [650, 90], [705, 130], [760, 95],
                        [410, 75], [620, 175], [790, 160], [840, 80],
                      ].map(([sx, sy], idx) => (
                        <circle
                          key={idx}
                          cx={sx}
                          cy={sy}
                          r={idx % 2 === 0 ? 2.6 : 1.8}
                          fill="#FFFBEB"
                          className="animate-twinkle"
                          style={{ animationDelay: `${idx * 0.35}s` }}
                        />
                      ))}
                    </g>
                  )}

                  {/* Right Sky Celestial & Weather (Bestie) */}
                  {weatherInfo.bestie.isDay ? (
                    <g>
                      <circle cx="1320" cy="110" r="36" fill="#FFB703" opacity="0.88" />
                      <g className="animate-cloud" fill="#FFFFFF" opacity="0.85">
                        <ellipse cx="1150" cy="125" rx="46" ry="18" />
                        <ellipse cx="1185" cy="118" rx="30" ry="14" />
                      </g>
                    </g>
                  ) : (
                    <g>
                      <circle cx="1330" cy="105" r="24" fill="#FDE68A" />
                      <circle cx="1320" cy="98" r="20" fill="#101828" />
                      <polyline
                        points="1020,95 1080,135 1145,100 1210,125 1265,85"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="1.2"
                        fill="none"
                      />
                      {[
                        [1020, 95], [1080, 135], [1145, 100], [1210, 125], [1265, 85],
                        [960, 160], [1180, 180], [1410, 90], [1490, 145],
                      ].map(([sx, sy], idx) => (
                        <circle
                          key={idx}
                          cx={sx}
                          cy={sy}
                          r={idx % 2 === 0 ? 2.6 : 1.8}
                          fill="#FFFBEB"
                          className="animate-twinkle"
                          style={{ animationDelay: `${idx * 0.4}s` }}
                        />
                      ))}
                    </g>
                  )}

                  {/* ==================== BIOME 1: SNOWY PEAK (0..380) ==================== */}
                  <polygon points="30,460 150,230 270,460" fill="#CBD5E1" />
                  <polygon points="150,230 112,304 135,295 150,312 168,294 188,304" fill="#FFFFFF" />
                  <polygon points="170,465 280,265 390,465" fill="#94A3B8" />
                  <polygon points="280,265 247,325 268,318 280,332 295,318 313,325" fill="#FFFFFF" />
                  <path d="M0 440 Q190 385 385 455 L385 820 L0 820 Z" fill="url(#snowHill)" />
                  {/* Frozen Pond & Snowman */}
                  <ellipse cx="135" cy="545" rx="68" ry="22" fill="#BAE6FD" stroke="#E0F2FE" strokeWidth="3" />
                  <g transform="translate(260, 465)">
                    <circle cx="0" cy="0" r="14" fill="#FFF" stroke="#CBD5E1" strokeWidth="1.5" />
                    <circle cx="0" cy="-18" r="10" fill="#FFF" stroke="#CBD5E1" strokeWidth="1.5" />
                    <polygon points="0,-18 10,-16 0,-14" fill="#F97316" />
                    <circle cx="-3" cy="-20" r="1.4" fill="#1E293B" />
                    <circle cx="3" cy="-20" r="1.4" fill="#1E293B" />
                  </g>
                  {/* Falling Snowflakes */}
                  {Array.from({ length: 18 }).map((_, i) => (
                    <circle
                      key={i}
                      cx={25 + i * 19}
                      cy={190 + (i % 4) * 35}
                      r={i % 3 === 0 ? 3.2 : 2.2}
                      fill="#FFFFFF"
                      className="animate-snow"
                      style={{
                        animationDuration: `${3.2 + (i % 5) * 0.7}s`,
                        animationDelay: `${(i % 6) * 0.5}s`,
                      }}
                    />
                  ))}

                  {/* ==================== BIOME 2: LAKE & STREAM (350..740) ==================== */}
                  <path d="M345 460 Q540 410 735 455 L735 820 L345 820 Z" fill="url(#lakeHill)" />
                  {/* Winding Stream from Hill into Crystal Lake */}
                  <path
                    d="M520 432 C500 475, 565 505, 535 555 C515 585, 545 615, 530 645"
                    stroke="#48CAE4"
                    strokeWidth="22"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <path
                    d="M520 432 C500 475, 565 505, 535 555"
                    stroke="#CAF0F8"
                    strokeWidth="4"
                    strokeDasharray="10 12"
                    fill="none"
                  />
                  <ellipse cx="525" cy="635" rx="115" ry="42" fill="#00B4D8" stroke="#90E0EF" strokeWidth="4" />
                  <ellipse cx="505" cy="630" rx="45" ry="12" fill="#90E0EF" opacity="0.5" />

                  {/* ==================== BIOME 3: CENTRAL COZY HILL (690..1130) ==================== */}
                  <path d="M685 455 Q910 355 1135 455 L1135 820 L685 820 Z" fill="url(#centerHill)" />
                  {/* Cozy Winding Dirt Path */}
                  <path
                    d="M740 530 Q910 495 1080 535"
                    stroke="#E6CCB2"
                    strokeWidth="24"
                    fill="none"
                    strokeLinecap="round"
                    opacity="0.75"
                  />

                  {/* ==================== BIOME 4: CACTUS DESERT (1090..1470) ==================== */}
                  <path d="M1085 460 Q1220 410 1320 455 Q1400 415 1475 460 L1475 820 L1085 820 Z" fill="url(#desertHill)" />
                  {/* Cacti */}
                  {[
                    { x: 1185, y: 455, s: 1 },
                    { x: 1345, y: 465, s: 1.15 },
                    { x: 1265, y: 555, s: 0.9 },
                  ].map((c, idx) => (
                    <g key={idx} transform={`translate(${c.x}, ${c.y}) scale(${c.s})`}>
                      <rect x="-6" y="-38" width="12" height="42" rx="6" fill="#2A9D8F" />
                      <path d="M-6 -20 L-16 -20 L-16 -32" stroke="#2A9D8F" strokeWidth="7" strokeLinecap="round" fill="none" />
                      <path d="M6 -14 L16 -14 L16 -26" stroke="#2A9D8F" strokeWidth="7" strokeLinecap="round" fill="none" />
                      <circle cx="0" cy="-40" r="3.5" fill="#FF6B8B" />
                    </g>
                  ))}

                  {/* ==================== BIOME 5: VOLCANO & LAVA (1435..1800) ==================== */}
                  <path d="M1430 465 L1565 255 L1675 255 L1800 465 L1800 820 L1430 820 Z" fill="url(#volcanoHill)" />
                  {/* Volcano Crater */}
                  <ellipse cx="1620" cy="256" rx="55" ry="12" fill="#F97316" className="animate-lava" />
                  {/* Flowing Lava Streams */}
                  <path
                    d="M1602 262 C1590 325, 1555 370, 1545 450 C1540 495, 1565 545, 1550 610"
                    stroke="#FB923C"
                    strokeWidth="14"
                    fill="none"
                    strokeLinecap="round"
                    className="animate-lava"
                  />
                  <path
                    d="M1640 262 C1655 320, 1685 365, 1695 445"
                    stroke="#F97316"
                    strokeWidth="10"
                    fill="none"
                    strokeLinecap="round"
                    className="animate-lava"
                  />
                  <ellipse cx="1552" cy="618" rx="48" ry="16" fill="#EA580C" className="animate-lava" />

                  {/* ==================== BUILDINGS (LONG-PRESS TO MOVE) ==================== */}
                  {(roomState.buildings || []).map((bld) => {
                    const isDragging = draggingEntity?.kind === 'building' && draggingEntity?.id === bld.id;
                    return (
                      <g
                        key={bld.id}
                        transform={`translate(${bld.pos.x}, ${bld.pos.y})`}
                        onPointerDown={(e) => handleEntityPointerDown(e, 'building', bld.id)}
                        className="cursor-pointer"
                      >
                        {isDragging && (
                          <circle cx="0" cy="5" r="44" fill="rgba(251, 191, 36, 0.25)" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 4" />
                        )}
                        <FacilitySprite type={bld.type} />
                        <text
                          x="0"
                          y="40"
                          textAnchor="middle"
                          fontSize="10"
                          fill="#3E362E"
                          fontWeight="bold"
                        >
                          {bld.name}
                        </text>
                      </g>
                    );
                  })}

                  {/* ==================== PETS (FREE WALKING + LONG-PRESS MOVE) ==================== */}
                  {(roomState.pets || INITIAL_PETS).map((pet) => {
                    const isDragging = draggingEntity?.kind === 'pet' && draggingEntity?.id === pet.id;
                    return (
                      <g
                        key={pet.id}
                        transform={`translate(${pet.x}, ${pet.y})`}
                        onPointerDown={(e) => handleEntityPointerDown(e, 'pet', pet.id)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPet(pet);
                        }}
                        style={{ transition: isDragging ? 'none' : 'transform 1.8s linear' }}
                        className="cursor-pointer"
                      >
                        {isDragging && (
                          <circle cx="0" cy="0" r="28" fill="rgba(251, 191, 36, 0.28)" stroke="#F59E0B" strokeWidth="2" />
                        )}
                        <PetSprite species={pet.species} flip={pet.dir === -1} />
                        <rect x="-20" y="18" width="40" height="14" rx="7" fill="rgba(255,255,255,0.88)" />
                        <text x="0" y="28" textAnchor="middle" fontSize="9.5" fill="#4A3B32" fontWeight="bold">
                          {pet.name}
                        </text>
                      </g>
                    );
                  })}

                  {/* ==================== BOTH BESTIES (FREE WALKING + LONG-PRESS MOVE) ==================== */}
                  {(['me', 'bestie']).map((role) => {
                    const prof = roomState.profiles[role];
                    const pos = prof.pos || { x: role === 'me' ? 875 : 945, y: 475 };
                    const isDragging = draggingEntity?.kind === 'profile' && draggingEntity?.id === role;
                    return (
                      <g
                        key={role}
                        transform={`translate(${pos.x}, ${pos.y})`}
                        onPointerDown={(e) => handleEntityPointerDown(e, 'profile', role)}
                        style={{ transition: isDragging ? 'none' : 'transform 1.8s linear' }}
                        className="cursor-pointer"
                      >
                        {isDragging && (
                          <circle cx="0" cy="0" r="42" fill="rgba(16, 185, 129, 0.25)" stroke="#10B981" strokeWidth="2" />
                        )}
                        <PaperDollAvatar
                          outfit={prof.outfit}
                          scale={1.08}
                          flip={prof.dir === -1}
                          walking={autoWalkEnabled && !isDragging}
                        />
                        <rect x="-26" y="40" width="52" height="16" rx="8" fill={role === 'me' ? '#059669' : '#D97706'} />
                        <text x="0" y="51" textAnchor="middle" fontSize="10" fill="#FFFFFF" fontWeight="bold">
                          {prof.nickname}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>

            {/* Nature White Noise Ambient Sound Bar */}
            <div className="rounded-2xl bg-white p-3 border border-amber-900/10 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#4A3B32]">
                  {activeNoise ? (
                    <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-stone-400" />
                  )}
                  <span>大自然白噪音背景音</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="0.05"
                    max="0.85"
                    step="0.05"
                    value={noiseVolume}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setNoiseVolume(val);
                      soundEngineRef.current?.setVolume(val);
                    }}
                    className="w-20 accent-emerald-600"
                  />
                  {activeNoise && (
                    <button
                      onClick={() => {
                        soundEngineRef.current?.stop();
                        setActiveNoise(null);
                      }}
                      className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
                    >
                      關閉
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'forest', label: '🌲 森林微風' },
                  { id: 'stream', label: '🌊 溪流湖畔' },
                  { id: 'campfire', label: '🔥 營火劈啪' },
                  { id: 'rain', label: '🌧️ 療癒細雨' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (activeNoise === item.id) {
                        soundEngineRef.current?.stop();
                        setActiveNoise(null);
                      } else {
                        soundEngineRef.current?.playPreset(item.id);
                        soundEngineRef.current?.setVolume(noiseVolume);
                        setActiveNoise(item.id);
                      }
                    }}
                    className={`text-xs py-1.5 px-2 rounded-xl font-medium transition border ${
                      activeNoise === item.id
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                        : 'bg-[#FAF6EE] text-[#4A3B32] border-amber-900/10 hover:bg-amber-100/60'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2: PAPER DOLL DRESS-UP                                         */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'dressup' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-white p-2.5 rounded-2xl border border-amber-900/10">
              <div className="flex gap-1.5">
                {(['me', 'bestie']).map((role) => (
                  <button
                    key={role}
                    onClick={() => setDressupTarget(role)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      dressupTarget === role
                        ? 'bg-emerald-600 text-white'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    幫 {roomState.profiles[role].nickname} 搭配
                  </button>
                ))}
              </div>

              {/* Permission toggle for own character */}
              <button
                onClick={() =>
                  updateRoomState((prev) => ({
                    ...prev,
                    profiles: {
                      ...prev.profiles,
                      [currentUser]: {
                        ...prev.profiles[currentUser],
                        allow_dressup: !prev.profiles[currentUser].allow_dressup,
                      },
                    },
                  }))
                }
                className={`text-xs px-2.5 py-1.5 rounded-xl flex items-center gap-1 font-medium border ${
                  roomState.profiles[currentUser].allow_dressup
                    ? 'bg-amber-50 text-amber-800 border-amber-300'
                    : 'bg-stone-100 text-stone-600 border-stone-300'
                }`}
              >
                {roomState.profiles[currentUser].allow_dressup ? (
                  <>
                    <Unlock className="w-3.5 h-3.5" /> 允許閨蜜幫我換裝
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" /> 已鎖定我的造型
                  </>
                )}
              </button>
            </div>

            {/* Preview Stage */}
            <div className="bg-gradient-to-b from-amber-50 to-emerald-50/60 rounded-3xl p-4 border border-amber-900/10 flex flex-col items-center">
              <svg viewBox="-60 -60 120 115" className="w-40 h-40">
                <PaperDollAvatar outfit={roomState.profiles[dressupTarget].outfit} scale={1.45} />
              </svg>
              <p className="text-sm font-bold text-[#3E362E]">
                {roomState.profiles[dressupTarget].nickname} 的今日穿搭
              </p>
              {dressupTarget !== currentUser && !roomState.profiles[dressupTarget].allow_dressup && (
                <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> 對方目前關閉了「允許換裝」權限喔！
                </p>
              )}
            </div>

            {/* Customization Controls */}
            <div className="bg-white rounded-3xl p-4 border border-amber-900/10 space-y-3.5">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1.5">膚色</label>
                <div className="flex gap-2.5">
                  {SKIN_TONES.map((c) => (
                    <button
                      key={c}
                      onClick={() => handleUpdateOutfit(dressupTarget, 'skin', c)}
                      style={{ backgroundColor: c }}
                      className={`w-8 h-8 rounded-full border-2 ${
                        roomState.profiles[dressupTarget].outfit.skin === c
                          ? 'border-emerald-600 scale-110'
                          : 'border-stone-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1.5">髮色</label>
                <div className="flex gap-2.5">
                  {HAIR_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => handleUpdateOutfit(dressupTarget, 'hairColor', c)}
                      style={{ backgroundColor: c }}
                      className={`w-8 h-8 rounded-full border-2 ${
                        roomState.profiles[dressupTarget].outfit.hairColor === c
                          ? 'border-emerald-600 scale-110'
                          : 'border-stone-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1.5">髮型</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {HAIR_STYLES.map((h) => (
                    <button
                      key={h.id}
                      onClick={() => handleUpdateOutfit(dressupTarget, 'hair', h.id)}
                      className={`text-xs py-2 px-3 rounded-xl border text-left font-medium ${
                        roomState.profiles[dressupTarget].outfit.hair === h.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-[#FAF6EE] text-stone-700 border-amber-900/10'
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1.5">上衣</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {TOP_OPTIONS.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => handleUpdateOutfit(dressupTarget, 'top', t.id)}
                      className={`text-xs py-2 px-3 rounded-xl border flex items-center gap-2 font-medium ${
                        roomState.profiles[dressupTarget].outfit.top === t.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-[#FAF6EE] text-stone-700 border-amber-900/10'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: t.color }} />
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1.5">下著</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {BOTTOM_OPTIONS.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => handleUpdateOutfit(dressupTarget, 'bottom', b.id)}
                      className={`text-xs py-2 px-3 rounded-xl border flex items-center gap-2 font-medium ${
                        roomState.profiles[dressupTarget].outfit.bottom === b.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-[#FAF6EE] text-stone-700 border-amber-900/10'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: b.color }} />
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1.5">飾品</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {ACC_OPTIONS.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => handleUpdateOutfit(dressupTarget, 'acc', a.id)}
                      className={`text-xs py-2 px-3 rounded-xl border font-medium ${
                        roomState.profiles[dressupTarget].outfit.acc === a.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-[#FAF6EE] text-stone-700 border-amber-900/10'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 3: DAILY HABITS & CUSTOM TEMP TASKS                            */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'tasks' && (
          <div className="space-y-3">
            {[
              { key: 'sleep', title: '🌙 睡眠作息目標' },
              { key: 'daily', title: '💧 日常健康習慣' },
              { key: 'temp', title: '✨ 今日臨時互動任務' },
            ].map((cat) => (
              <div key={cat.key} className="bg-white rounded-3xl p-4 border border-amber-900/10 space-y-2">
                <h3 className="font-bold text-sm text-[#4A3B32]">{cat.title}</h3>
                {(roomState.tasks || [])
                  .filter((t) => t.category === cat.key)
                  .map((task) => (
                    <div
                      key={task.id}
                      onClick={() => toggleTaskComplete(task.id)}
                      className={`cursor-pointer p-3 rounded-2xl border transition flex items-center justify-between gap-2 ${
                        task.is_completed
                          ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                          : 'bg-[#FAF6EE] border-amber-900/10 hover:bg-amber-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                            task.is_completed
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white border-stone-300'
                          }`}
                        >
                          {task.is_completed && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${task.is_completed ? 'line-through opacity-75' : ''}`}>
                            {task.title}
                          </p>
                          <p className="text-[11px] text-amber-800 mt-0.5">
                            獎勵：{task.reward_name}
                            {task.reward_pet ? ` + ${task.reward_pet.name}` : ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            ))}

            {/* Add Custom Temp Task */}
            <form onSubmit={handleAddTempTask} className="bg-white rounded-3xl p-4 border border-amber-900/10 space-y-2.5">
              <h3 className="font-bold text-sm text-[#4A3B32]">➕ 新增今日臨時約定任務</h3>
              <input
                type="text"
                placeholder="例如：一起語音讀書 30 分鐘、分享晚餐照片..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15 focus:outline-none focus:border-emerald-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newTaskFacility}
                  onChange={(e) => setNewTaskFacility(e.target.value)}
                  className="text-xs px-2.5 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
                >
                  {FACILITY_PRESETS.map((f) => (
                    <option key={f.type} value={f.type}>
                      建築：{f.emoji} {f.name}
                    </option>
                  ))}
                </select>
                <select
                  value={newTaskPet}
                  onChange={(e) => setNewTaskPet(e.target.value)}
                  className="text-xs px-2.5 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
                >
                  {PET_PRESETS.map((p) => (
                    <option key={p.species} value={p.species}>
                      萌寵：{p.emoji} {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
              >
                加入今日任務清單
              </button>
            </form>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 4: FIRESTATION EMERGENCY POLL                                  */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'firestation' && (
          <div className="space-y-3">
            <div className="bg-gradient-to-br from-rose-50 to-amber-50 rounded-3xl p-4 border border-rose-200/80 shadow-xs">
              <div className="flex items-center gap-2 text-rose-700 font-bold text-sm mb-2">
                <Flame className="w-4 h-4" />
                <span>雙人緊急選擇障礙消防站</span>
              </div>
              <p className="text-base font-bold text-[#3E362E] mb-3">
                {roomState.emergencyPoll?.question}
              </p>
              <div className="space-y-2">
                {(roomState.emergencyPoll?.options || []).map((opt, idx) => {
                  const meVoted = roomState.emergencyPoll?.votes?.me === idx;
                  const bestieVoted = roomState.emergencyPoll?.votes?.bestie === idx;
                  const mySelected = roomState.emergencyPoll?.votes?.[currentUser] === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() =>
                        updateRoomState((prev) => ({
                          ...prev,
                          emergencyPoll: {
                            ...prev.emergencyPoll,
                            votes: {
                              ...prev.emergencyPoll.votes,
                              [currentUser]: idx,
                            },
                          },
                        }))
                      }
                      className={`w-full p-3 rounded-2xl border text-left transition flex items-center justify-between ${
                        mySelected
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                          : 'bg-white text-[#3E362E] border-rose-200 hover:bg-rose-100/50'
                      }`}
                    >
                      <span className="font-bold text-sm">{opt}</span>
                      <div className="flex items-center gap-1 text-xs">
                        {meVoted && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                            {meProf.nickname}選這個
                          </span>
                        )}
                        {bestieVoted && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                            {bestieProf.nickname}選這個
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPollQuestion.trim() || !newPollOpt1.trim() || !newPollOpt2.trim()) return;
                updateRoomState((prev) => ({
                  ...prev,
                  emergencyPoll: {
                    active: true,
                    question: newPollQuestion.trim(),
                    options: [newPollOpt1.trim(), newPollOpt2.trim()],
                    votes: { me: null, bestie: null },
                  },
                }));
                setNewPollQuestion('');
                setNewPollOpt1('');
                setNewPollOpt2('');
              }}
              className="bg-white rounded-3xl p-4 border border-amber-900/10 space-y-2.5"
            >
              <h3 className="font-bold text-sm text-[#4A3B32]">🚨 發起新的雙人緊急投票</h3>
              <input
                type="text"
                placeholder="輸入選擇障礙難題（例如：週末要穿哪件外套？）"
                value={newPollQuestion}
                onChange={(e) => setNewPollQuestion(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="選項 A"
                  value={newPollOpt1}
                  onChange={(e) => setNewPollOpt1(e.target.value)}
                  className="text-sm px-3 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
                />
                <input
                  type="text"
                  placeholder="選項 B"
                  value={newPollOpt2}
                  onChange={(e) => setNewPollOpt2(e.target.value)}
                  className="text-sm px-3 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition"
              >
                發布緊急投票給閨蜜
              </button>
            </form>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 5: HANDWRITTEN GOSSIP NEWSPAPER (Resets Daily at 03:00 AM)     */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'newspaper' && (
          <div className="space-y-3">
            {/* Vintage Newspaper Masthead */}
            <div className="bg-[#F5EFE2] rounded-3xl p-4 border-2 border-[#8C7A6B]/40 shadow-sm">
              <div className="border-b-2 border-[#5C4D3C] pb-2 mb-3 text-center">
                <p className="text-[11px] tracking-widest text-[#6E5D4F]">
                  HILLBESTIE DAILY CHRONICLE · 雙人私密手寫八卦日報
                </p>
                <h2 className="font-handwritten-title text-3xl text-[#2E241D] mt-0.5">
                  小山丘手寫情報站
                </h2>
                <p className="text-[11px] text-rose-700 font-medium mt-1">
                  ⏰ 每日凌晨 03:00 準時閱後即焚清零（倒數 {getCountdownTo3AM(nowTick)}）
                </p>
              </div>

              {/* Publish New Gossip Form */}
              <form onSubmit={handleAddGossip} className="space-y-2 bg-[#FAF6EE] p-3 rounded-2xl border border-[#8C7A6B]/25">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-handwritten-body text-sm font-bold text-[#4A3B32]">
                    ✍️ 投稿今日最新八卦 / 頭條
                  </span>
                  <select
                    value={gossipStatus}
                    onChange={(e) => setGossipStatus(e.target.value)}
                    className="text-xs px-2 py-1 rounded-lg bg-white border border-amber-900/20 font-medium"
                  >
                    {GOSSIP_STATUSES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  placeholder="下一個吸睛的手寫新聞標題..."
                  value={gossipTitle}
                  onChange={(e) => setGossipTitle(e.target.value)}
                  className="w-full font-handwritten-body text-base px-3 py-1.5 rounded-xl bg-white border border-amber-900/15 focus:outline-none focus:border-amber-600"
                />
                <textarea
                  rows={2}
                  placeholder="寫下今天發生的八卦細節、心動瞬間或生活爆料..."
                  value={gossipContent}
                  onChange={(e) => setGossipContent(e.target.value)}
                  className="w-full font-handwritten-body text-sm px-3 py-1.5 rounded-xl bg-white border border-amber-900/15 focus:outline-none focus:border-amber-600"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-[#4A3B32] text-[#FAF6EE] text-xs font-bold hover:bg-[#362A23] transition flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> 刊登到手寫情報站
                </button>
              </form>

              {/* Gossip Articles List */}
              <div className="mt-3.5 space-y-3">
                {(roomState.gossipNews || []).length === 0 ? (
                  <p className="font-handwritten-body text-center text-stone-500 py-6 text-base">
                    凌晨三點剛清零完畢～快來搶下今天第一則獨家頭條吧！
                  </p>
                ) : (
                  (roomState.gossipNews || []).map((item) => {
                    const currentSt =
                      GOSSIP_STATUSES.find((s) => s.id === item.status) || GOSSIP_STATUSES[0];
                    return (
                      <article
                        key={item.id}
                        className="bg-[#FFFDF9] p-3.5 rounded-2xl border border-[#8C7A6B]/30 shadow-2xs space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-handwritten-title text-2xl leading-snug text-[#2B211B]">
                            {item.title}
                          </h3>
                          <span
                            className={`shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full border ${currentSt.badgeClass}`}
                          >
                            {currentSt.label}
                          </span>
                        </div>

                        <p className="font-handwritten-body text-base leading-relaxed text-[#3E362E] whitespace-pre-wrap">
                          {item.content}
                        </p>

                        {/* Instant Status Switcher */}
                        <div className="pt-2 border-t border-dashed border-[#8C7A6B]/30 flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-handwritten-body text-xs text-stone-500">
                            特派記者：{item.author}
                          </span>
                          <div className="flex items-center gap-1">
                            {GOSSIP_STATUSES.map((st) => (
                              <button
                                key={st.id}
                                onClick={() => handleCycleGossipStatus(item.id, st.id)}
                                className={`text-[10px] px-2 py-0.5 rounded-full border transition ${
                                  item.status === st.id
                                    ? st.badgeClass + ' font-bold'
                                    : 'bg-stone-50 text-stone-500 border-stone-200 hover:bg-stone-100'
                                }`}
                              >
                                {st.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 6: 24-HOUR COLLABORATIVE DRAWING CANVAS                        */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'canvas' && (
          <div className="space-y-3">
            <div className="bg-white rounded-3xl p-3.5 border border-amber-900/10 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-sm text-[#4A3B32]">🎨 雙人即時共繪塗鴉畫布</h3>
                  <p className="text-[11px] text-amber-700">
                    ⏳ 保存 24 小時後自動清零（剩餘 {getCanvasRemainingText(roomState.canvasData?.createdAt || Date.now(), nowTick.getTime())}）
                  </p>
                </div>
                <button
                  onClick={() =>
                    updateRoomState((prev) => ({
                      ...prev,
                      canvasData: { createdAt: Date.now(), strokes: [] },
                    }))
                  }
                  className="text-xs px-2.5 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-bold hover:bg-amber-200 transition flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> 新建空白畫布
                </button>
              </div>

              {/* Color & Brush Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF6EE] p-2 rounded-2xl">
                <div className="flex items-center gap-1.5">
                  {CANVAS_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setIsEraser(false);
                        setBrushColor(c);
                      }}
                      style={{ backgroundColor: c }}
                      className={`w-6 h-6 rounded-full border-2 transition ${
                        !isEraser && brushColor === c ? 'border-emerald-600 scale-110' : 'border-stone-300'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  {[2, 5, 10].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => {
                        setIsEraser(false);
                        setBrushSize(sz);
                      }}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                        !isEraser && brushSize === sz
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white text-stone-600 border border-stone-200'
                      }`}
                    >
                      {sz === 2 ? '細' : sz === 5 ? '中' : '粗'}
                    </button>
                  ))}
                  <button
                    onClick={() => setIsEraser((v) => !v)}
                    className={`p-1.5 rounded-lg border ${
                      isEraser ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-stone-600 border-stone-200'
                    }`}
                    title="橡皮擦"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      updateRoomState((prev) => ({
                        ...prev,
                        canvasData: {
                          ...prev.canvasData,
                          strokes: (prev.canvasData?.strokes || []).slice(0, -1),
                        },
                      }))
                    }
                    className="p-1.5 rounded-lg bg-white text-stone-600 border border-stone-200"
                    title="復原上一筆"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Drawing Canvas Surface */}
              <div className="rounded-2xl overflow-hidden border-2 border-dashed border-amber-900/20 bg-[#FFFDF9] touch-none">
                <canvas
                  ref={canvasElemRef}
                  width={720}
                  height={720}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  className="w-full aspect-square block cursor-crosshair"
                />
              </div>

              <button
                onClick={handleExportCanvasToPhone}
                className="w-full py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Download className="w-4 h-4" /> 匯出畫作並儲存到手機相簿／檔案
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 7: REAL-TIME ASMR VOICE CHAT ROOM                              */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'asmr' && (
          <div className="space-y-3">
            <div className="bg-gradient-to-b from-[#232946] to-[#121629] text-white rounded-3xl p-5 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-indigo-300 font-bold">
                    BINAURAL WHISPER CALL
                  </span>
                  <h3 className="text-lg font-bold flex items-center gap-1.5 mt-0.5">
                    🎧 雙人即時 ASMR 語音房
                  </h3>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-indigo-200">
                  {peerConnStatus}
                </span>
              </div>

              {/* Animated ASMR Soundwave Ring */}
              <div className="flex flex-col items-center justify-center py-4">
                <div
                  style={{
                    transform: `scale(${1 + micLevel / 260})`,
                  }}
                  className={`w-28 h-28 rounded-full flex items-center justify-center transition-transform duration-100 ${
                    asmrCallActive
                      ? 'bg-indigo-500/30 ring-4 ring-indigo-400/50'
                      : 'bg-white/10 ring-2 ring-white/15'
                  }`}
                >
                  <Headphones className="w-11 h-11 text-indigo-200" />
                </div>
                <p className="text-xs text-indigo-200/80 mt-3 text-center">
                  {asmrCallActive
                    ? '已開啟高解析耳語收音（關閉過度降噪以保留氣音與環境療癒細節）'
                    : '戴上耳機，像打電話一樣和閨蜜輕聲聊天或一起唸書吧'}
                </p>
              </div>

              {/* Call Controls */}
              <div className="flex items-center justify-center gap-3">
                {!asmrCallActive ? (
                  <button
                    onClick={startAsmrCall}
                    className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm flex items-center gap-2 shadow-lg transition"
                  >
                    <PhoneCall className="w-4 h-4" /> 撥打 ASMR 語音給 {roomState.profiles[partnerRole]?.nickname}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={toggleMuteMic}
                      className={`p-3.5 rounded-2xl font-bold text-xs flex items-center gap-1.5 ${
                        asmrMuted ? 'bg-amber-500 text-white' : 'bg-white/15 text-white'
                      }`}
                    >
                      {asmrMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      {asmrMuted ? '已靜音' : '麥克風開啟'}
                    </button>

                    <button
                      onClick={() => setWhisperBoost((v) => !v)}
                      className={`px-3.5 py-3.5 rounded-2xl text-xs font-bold ${
                        whisperBoost ? 'bg-indigo-500 text-white' : 'bg-white/15 text-indigo-200'
                      }`}
                    >
                      ✨ 耳語增強 {whisperBoost ? 'ON' : 'OFF'}
                    </button>

                    <button
                      onClick={stopAsmrCall}
                      className="p-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5"
                    >
                      <PhoneOff className="w-4 h-4" /> 掛斷
                    </button>
                  </>
                )}
              </div>

              {/* Co-listening ASMR Triggers */}
              <div className="pt-3 border-t border-white/10">
                <p className="text-xs font-bold text-indigo-200 mb-2">
                  ✨ 雙人同步 ASMR 音效板（點擊後雙方手機同時播放）
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ASMR_TRIGGERS.map((trg) => (
                    <button
                      key={trg.id}
                      onClick={() => {
                        soundEngineRef.current?.playAsmrTrigger(trg.id);
                        updateRoomState((prev) => ({
                          ...prev,
                          asmrEvent: {
                            id: `asmr-${Date.now()}-${Math.random()}`,
                            triggerId: trg.id,
                            by: currentUser,
                            ts: Date.now(),
                          },
                        }));
                      }}
                      className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-left transition border border-white/10"
                    >
                      <div className="text-xs font-bold text-white">{trg.label}</div>
                      <div className="text-[10px] text-indigo-200/80 mt-0.5">{trg.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================================================================== */}
      {/* BOTTOM NAVIGATION BAR                                                */}
      {/* ==================================================================== */}
      <nav className="fixed bottom-0 inset-x-0 max-w-2xl mx-auto z-30 bg-[#FAF6EE]/95 backdrop-blur-md border-t border-amber-900/15 px-1 py-1.5">
        <div className="grid grid-cols-7 gap-0.5">
          {[
            { id: 'hill', label: '小山丘', Icon: Mountain },
            { id: 'dressup', label: '換裝', Icon: Shirt },
            { id: 'tasks', label: '任務', Icon: CheckSquare },
            { id: 'firestation', label: '消防站', Icon: Flame },
            { id: 'newspaper', label: '情報報', Icon: Newspaper },
            { id: 'canvas', label: '畫布', Icon: Palette },
            { id: 'asmr', label: 'ASMR', Icon: Headphones },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                  active
                    ? 'bg-emerald-600 text-white font-bold shadow-2xs'
                    : 'text-stone-600 hover:bg-amber-900/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] mt-0.5 leading-tight">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ==================================================================== */}
      {/* MODAL 1: PET DETAILS POPUP                                           */}
      {/* ==================================================================== */}
      {selectedPet && (
        <div
          onClick={() => setSelectedPet(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF9] rounded-3xl p-5 max-w-xs w-full border border-amber-900/15 shadow-xl text-center space-y-2.5"
          >
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 flex items-center justify-center">
              <svg viewBox="-25 -25 50 45" className="w-12 h-12">
                <PetSprite species={selectedPet.species} />
              </svg>
            </div>
            <h4 className="font-bold text-base text-[#3E362E]">{selectedPet.name}</h4>
            <p className="text-xs text-emerald-700 font-medium">{selectedPet.source}</p>
            <p className="text-xs text-stone-600 bg-[#FAF6EE] p-2.5 rounded-2xl">
              「{selectedPet.quote}」
            </p>
            <button
              onClick={() => setSelectedPet(null)}
              className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              摸摸牠並關閉
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: EDIT PROFILE & GLOBAL CITY WEATHER                          */}
      {/* ==================================================================== */}
      {editingProfileRole && (
        <div
          onClick={() => setEditingProfileRole(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF9] rounded-3xl p-5 max-w-sm w-full border border-amber-900/15 shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-base text-[#3E362E]">
                編輯 {roomState.profiles[editingProfileRole].nickname} 的狀態與所在城市
              </h4>
              <button onClick={() => setEditingProfileRole(null)}>
                <X className="w-4 h-4 text-stone-500" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">暱稱</label>
              <input
                type="text"
                value={roomState.profiles[editingProfileRole].nickname}
                onChange={(e) =>
                  updateRoomState((prev) => ({
                    ...prev,
                    profiles: {
                      ...prev.profiles,
                      [editingProfileRole]: {
                        ...prev.profiles[editingProfileRole],
                        nickname: e.target.value,
                      },
                    },
                  }))
                }
                className="w-full text-sm px-3 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">今日心情短語</label>
              <input
                type="text"
                value={roomState.profiles[editingProfileRole].mood}
                onChange={(e) =>
                  updateRoomState((prev) => ({
                    ...prev,
                    profiles: {
                      ...prev.profiles,
                      [editingProfileRole]: {
                        ...prev.profiles[editingProfileRole],
                        mood: e.target.value,
                      },
                    },
                  }))
                }
                className="w-full text-sm px-3 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
              />
            </div>

            {/* Global City Search (Inside or Outside Taiwan) */}
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                🌍 所在城市（支援全球城市即時天氣與日夜星空）
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="輸入城市名，如：台北、東京、Chicago、London..."
                  value={citySearchQuery}
                  onChange={(e) => handleSearchCity(e.target.value)}
                  className="flex-1 text-sm px-3 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
                />
              </div>
              {searchingCity && <p className="text-[11px] text-stone-500 mt-1">搜尋全球城市中...</p>}
              {citySearchResults.length > 0 && (
                <div className="mt-1.5 max-h-36 overflow-y-auto rounded-xl border border-amber-900/15 bg-white divide-y">
                  {citySearchResults.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        updateRoomState((prev) => ({
                          ...prev,
                          profiles: {
                            ...prev.profiles,
                            [editingProfileRole]: {
                              ...prev.profiles[editingProfileRole],
                              city: c.name,
                              cityDisplay: c.name,
                              lat: c.latitude,
                              lon: c.longitude,
                            },
                          },
                        }));
                        setCitySearchQuery(c.name);
                        setCitySearchResults([]);
                      }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-emerald-50 flex items-center justify-between"
                    >
                      <span className="font-bold text-stone-800">{c.name}</span>
                      <span className="text-stone-500">
                        {c.admin1 ? `${c.admin1}, ` : ''}
                        {c.country}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Day/Night Starfield Preview Switcher */}
              <div className="mt-2 flex items-center justify-between bg-[#FAF6EE] p-2 rounded-xl">
                <span className="text-[11px] text-stone-600">天空日夜預覽：</span>
                <div className="flex gap-1">
                  <button
                    onClick={() =>
                      setWeatherInfo((prev) => ({
                        ...prev,
                        [editingProfileRole]: { ...prev[editingProfileRole], isDay: true },
                      }))
                    }
                    className="text-[11px] px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-medium"
                  >
                    ☀️ 白晝
                  </button>
                  <button
                    onClick={() =>
                      setWeatherInfo((prev) => ({
                        ...prev,
                        [editingProfileRole]: { ...prev[editingProfileRole], isDay: false },
                      }))
                    }
                    className="text-[11px] px-2 py-0.5 rounded bg-indigo-900 text-white font-medium"
                  >
                    🌙 星空夜晚
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setEditingProfileRole(null)}
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              完成並同步
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: INVITE BESTIE & SHARE ROOM LINK                             */}
      {/* ==================================================================== */}
      {showInviteModal && (
        <div
          onClick={() => setShowInviteModal(false)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF9] rounded-3xl p-5 max-w-sm w-full border border-amber-900/15 shadow-xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-base text-[#3E362E] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-600" /> 專屬雙人房間連結
              </h4>
              <button onClick={() => setShowInviteModal(false)}>
                <X className="w-4 h-4 text-stone-500" />
              </button>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              每組閨蜜都可以產生自己的專屬連結！把下方連結傳給你的閨蜜，兩人在不同手機打開就能進入同一座小山丘。
            </p>

            <div className="p-3 rounded-2xl bg-[#FAF6EE] border border-amber-900/15 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500">目前房間代碼</span>
                <span className="font-mono font-bold text-sm text-emerald-700">{roomCode}</span>
              </div>
              <div className="text-[11px] font-mono bg-white p-2 rounded-xl border border-stone-200 break-all text-stone-700">
                {shareUrl}
              </div>
              <button
                onClick={handleCopyShareLink}
                className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition flex items-center justify-center gap-1.5"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedLink ? '已複製專屬邀請連結！' : '複製專屬邀請連結分享給閨蜜'}
              </button>
            </div>

            <div className="pt-2 border-t border-amber-900/10 space-y-2">
              <label className="text-xs font-bold text-stone-600 block">
                切換或建立新房間（給其他閨蜜組合使用）
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={customRoomInput}
                  onChange={(e) => setCustomRoomInput(e.target.value.toUpperCase())}
                  placeholder="輸入房間代碼"
                  className="flex-1 text-xs font-mono px-3 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
                />
                <button
                  onClick={() => handleSwitchRoom(customRoomInput)}
                  className="px-3 py-2 rounded-xl bg-[#4A3B32] text-white text-xs font-bold"
                >
                  進入
                </button>
              </div>
              <button
                onClick={handleGenerateRandomRoom}
                className="w-full py-2 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold hover:bg-amber-200 transition flex items-center justify-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> 🎲 隨機產生一組全新雙人房間
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 4: SUPABASE CLOUD CONNECTION CONFIG                            */}
      {/* ==================================================================== */}
      {showCloudSetupModal && (
        <div
          onClick={() => setShowCloudSetupModal(false)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF9] rounded-3xl p-5 max-w-sm w-full border border-amber-900/15 shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-base text-[#3E362E] flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-emerald-600" /> Supabase 雲端連線設定
              </h4>
              <button onClick={() => setShowCloudSetupModal(false)}>
                <X className="w-4 h-4 text-stone-500" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              若部署時尚未設定環境變數，可直接在此貼上你的 Supabase Project URL 與 Publishable Key，立即開啟跨手機即時同步：
            </p>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">Project URL</label>
              <input
                type="text"
                value={supabaseUrlInput}
                onChange={(e) => setSupabaseUrlInput(e.target.value)}
                className="w-full text-xs font-mono px-3 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                Publishable Key (sb_publishable_...)
              </label>
              <input
                type="text"
                placeholder="貼上 sb_publishable_ 開頭金鑰"
                value={supabaseKeyInput}
                onChange={(e) => setSupabaseKeyInput(e.target.value)}
                className="w-full text-xs font-mono px-3 py-2 rounded-xl bg-[#FAF6EE] border border-amber-900/15"
              />
            </div>

            <button
              onClick={() => {
                saveLocalSupabaseConfig(supabaseUrlInput, supabaseKeyInput);
                setShowCloudSetupModal(false);
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
            >
              儲存並連線雲端資料庫
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
