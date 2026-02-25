"use client";

import { ArrowLeft, Cpu, Database, Layout, Server, Code2, Globe, Sparkles, Terminal, BookOpen } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function AboutPage() {
  return (
    <div className="min-h-screen overflow-y-auto bg-[#0d0d0d] text-gray-300 selection:bg-indigo-500/30 font-sans">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#0d0d0d]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="group flex items-center gap-2 text-sm font-medium hover:text-white transition-colors">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            Back to Chat
          </Link>
          <div className="flex items-center gap-4 text-[11px] font-mono text-gray-500">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> API ONLINE</span>
            <span>v2.0.4 // SARDORCODEV</span>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-16">
        {/* Hero Section */}
        <section className="mb-20">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight"
          >
            Inside ELIZA <span className="text-indigo-500 text-3xl md:text-5xl font-light">/ Modernized</span>
          </motion.h1>
          <p className="text-xl text-gray-400 leading-relaxed max-w-3xl">
            Bu loyiha 1966-yilda Jozef Vayzenbaum tomonidan yaratilgan dunyodagi birinchi chat-bot — **ELIZA**ni zamonaviy Full-Stack arxitekturasida qayta tiriltiradi. Biz shunchaki skriptni emas, balki to'liq foydalanuvchi tajribasini (UX) modernizatsiya qildik.
          </p>
        </section>

        {/* Technical Architecture Layer */}
        <section className="mb-24">
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <Server className="text-indigo-500" /> System Architecture
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#141414] border border-white/5">
              <div className="text-indigo-500 mb-4"><Layout size={32} /></div>
              <h3 className="text-white font-bold mb-2 text-lg">Frontend (Next.js 14)</h3>
              <ul className="text-sm space-y-2 text-gray-400">
                <li>• App Router & Server Components</li>
                <li>• Framer Motion animations</li>
                <li>• Tailwind CSS Typography</li>
                <li>• Client-side session management</li>
              </ul>
            </div>
            <div className="p-6 rounded-2xl bg-[#141414] border border-white/5">
              <div className="text-indigo-500 mb-4"><Database size={32} /></div>
              <h3 className="text-white font-bold mb-2 text-lg">Backend (FastAPI)</h3>
              <ul className="text-sm space-y-2 text-gray-400">
                <li>• Asynchronous request handling</li>
                <li>• Pydantic data validation</li>
                <li>• RESTful API endpoints</li>
                <li>• Cross-Origin Resource Sharing (CORS)</li>
              </ul>
            </div>
            <div className="p-6 rounded-2xl bg-[#141414] border border-white/5">
              <div className="text-indigo-500 mb-4"><Cpu size={32} /></div>
              <h3 className="text-white font-bold mb-2 text-lg">Logic Engine</h3>
              <ul className="text-sm space-y-2 text-gray-400">
                <li>• Pattern-matching (RegEx)</li>
                <li>• Pronoun reflection table</li>
                <li>• Memory stack (Context retention)</li>
                <li>• Cyclical response selection</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Deep Dive: How it works */}
        <section className="mb-24 bg-[#141414] rounded-3xl p-8 border border-white/5">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Code2 className="text-indigo-500" /> Algoritmni chuqur o'rganish
          </h2>
          <div className="space-y-8">
            <div>
              <h4 className="text-indigo-400 font-mono text-sm mb-2 uppercase tracking-widest">01. Input Processing</h4>
              <p className="text-gray-400">Foydalanuvchi yuborgan har bir matn birinchi navbatda kichik harflarga o'tkaziladi va maxsus belgilar tozalanadi. So'ngra `RULES` jadvalidagi kalit so'zlar bilan taqqoslanadi.</p>
            </div>
            <div>
              <h4 className="text-indigo-400 font-mono text-sm mb-2 uppercase tracking-widest">02. Priority Matching</h4>
              <p className="text-gray-400">Har bir kalit so'z (masalan: "mother", "computer", "name") o'zining ustunlik darajasiga (priority) ega. Agar gapda bir nechta kalit so'z bo'lsa, ELIZA eng yuqori ustunlikka ega bo'lganini tanlaydi.</p>
            </div>
            <div>
              <h4 className="text-indigo-400 font-mono text-sm mb-2 uppercase tracking-widest">03. Reflection Table</h4>
              <p className="text-gray-400">Bot foydalanuvchiga qaytarilayotgan gapdagi olmoshlarni o'zgartiradi. Masalan: "I am feeling sad" gapidan "Why are you feeling sad?" yasash uchun "I am" → "you are" shakliga o'tkaziladi.</p>
            </div>
          </div>
        </section>

        {/* Session Model Diagram */}
        <section className="mb-24">
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <Sparkles className="text-indigo-500" /> Session Persistence
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <p className="text-gray-400 leading-relaxed">
                Har bir foydalanuvchi uchun alohida **Session ID** generatsiya qilinadi. Bu ELIZA-ga bir vaqtning o'zida minglab odamlar bilan suhbatlashish imkonini beradi va ularning "memory stack" (xotira) ma'lumotlari bir-biriga aralashib ketmaydi.
              </p>
              <div className="bg-indigo-500/10 p-4 rounded-xl border border-indigo-500/20">
                <code className="text-indigo-400 text-xs">
                  UUID Store: dict[session_id → Eliza_Instance]
                </code>
              </div>
            </div>
            <div className="bg-[#000] p-6 rounded-2xl border border-white/10 font-mono text-[10px] leading-tight overflow-hidden">
               <pre className="text-green-500">
{`POST /chat HTTP/1.1
{
  "session_id": "550e8400-e29b...",
  "message": "I feel overwhelmed"
}

HTTP/1.1 200 OK
{
  "response": "Tell me more about feeling overwhelmed.",
  "status": "success"
}`}
               </pre>
            </div>
          </div>
        </section>

        {/* Feature List */}
        <section className="mb-24">
           <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <BookOpen className="text-indigo-500" /> Key Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            <div className="flex gap-4">
              <div className="flex-none w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-indigo-500 font-bold italic">T</div>
              <div><p className="font-bold">Typewriter Effect</p><p className="text-xs text-gray-500">AI javoblarini harfma-harf chiqarish orqali zamonaviy tajriba yaratadi.</p></div>
            </div>
            <div className="flex gap-4">
              <div className="flex-none w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-indigo-500 font-bold italic">M</div>
              <div><p className="font-bold">Memory Stack</p><p className="text-xs text-gray-500">Suhbat davomida aytilgan muhim ma'lumotlarni eslab qolish.</p></div>
            </div>
            <div className="flex gap-4">
              <div className="flex-none w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-indigo-500 font-bold italic">H</div>
              <div><p className="font-bold">Chat History</p><p className="text-xs text-gray-500">Sidebar'da oxirgi suhbatlar ro'yxatini interaktiv ko'rsatish.</p></div>
            </div>
            <div className="flex gap-4">
              <div className="flex-none w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-indigo-500 font-bold italic">D</div>
              <div><p className="font-bold">Dark UI</p><p className="text-xs text-gray-500">Minimalist va ko'zni charchatmaydigan "ChatGPT" uslubidagi dizayn.</p></div>
            </div>
          </div>
        </section>

        {/* Developer CTA */}
        <section className="py-20 border-t border-white/5 text-center">
          <h2 className="text-3xl font-bold text-white mb-6 italic">Developed by sardorcodev</h2>
          <div className="flex justify-center gap-4">
            <a href="https://github.com/sardorcodev" target="_blank" className="px-6 py-2 rounded-lg bg-white text-black font-semibold hover:bg-gray-200 transition-all flex items-center gap-2">
              <Code2 size={16} /> GitHub
            </a>
            <a href="https://linktr.ee/sardorcodev" target="_blank" className="px-6 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all flex items-center gap-2">
              <Globe size={16} /> Linktree
            </a>
          </div>
        </section>
      </main>

      <footer className="pb-10 text-center text-[10px] text-gray-600 uppercase tracking-[0.2em]">
        Classic Logic 1966 • Web UI 2026 • MIT Licensed
      </footer>
    </div>
  );
}