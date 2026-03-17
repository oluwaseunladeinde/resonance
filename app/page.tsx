'use client'

import { useState } from 'react'
import {
  Upload, Phone, Calendar, Globe, Link2, FileText,
  BarChart3, ChevronDown, ArrowRight, Users, Clock,
  TrendingUp, Star, Shield, PlayCircle
} from 'lucide-react'
import Navbar from '@/components/navbar'
import HeroVisual from '@/components/hero-visual'
import PricingCard from '@/components/pricing-card'
import Link from 'next/link'
import { ResonanceLogo } from '@/components/icons/logo'

// ─── DATA ──────────────────────────────────────────────────────────────────────

const steps = [
  { number: '01', icon: Upload, title: 'Import Candidates', description: 'Drop a CSV, connect your ATS, or paste LinkedIn profiles. Resonance ingests resumes, cover letters, and portfolios in seconds.', detail: 'Supports Greenhouse, Lever, Workday, Ashby & 40+ ATS platforms' },
  { number: '02', icon: Phone, title: 'AI Places the Call', description: 'Your voice agent dials the candidate automatically — sounding natural, warm, and human. It asks your exact screening questions and listens intelligently.', detail: 'Calls in 40+ languages, adapts tone to role seniority' },
  { number: '03', icon: Calendar, title: 'Interview Scheduled', description: 'Based on candidate responses and live scoring, Resonance auto-books the next interview round in your calendar — zero manual effort.', detail: 'Integrates with Google Calendar, Calendly, and Outlook' },
]

const features = [
  { icon: Calendar, title: 'Auto-Scheduling', description: 'Checks your team\'s real-time availability and schedules next-round interviews automatically — no back-and-forth emails, ever.', accent: '#6C47FF', light: '#EEF0FF' },
  { icon: Globe, title: 'Multilingual Support', description: 'Conduct screening calls in over 40 languages. The AI seamlessly matches the candidate\'s language, ensuring no top talent slips through.', accent: '#7C3AED', light: '#F5F3FF' },
  { icon: Link2, title: 'ATS Integrations', description: 'Plug into Greenhouse, Lever, Workday, Ashby, and 40+ ATS platforms. Candidate data, scores, and transcripts sync back automatically.', accent: '#4F46E5', light: '#EEF2FF' },
  { icon: FileText, title: 'Real-Time Transcripts', description: 'Every call is transcribed, timestamped, and searchable. Reviewers can skim key moments, replay audio, and leave comments.', accent: '#0EA5E9', light: '#F0F9FF' },
  { icon: BarChart3, title: 'AI Candidate Scoring', description: 'Every answer is scored against your rubric in real time. Get structured assessments — not gut feelings — for every candidate.', accent: '#10B981', light: '#F0FDF4' },
  { icon: Shield, title: 'Bias Reduction', description: 'Standardized questions, objective rubrics, and anonymized scoring help reduce unconscious bias and ensure fair evaluation.', accent: '#F59E0B', light: '#FFFBEB' },
]

const stats = [
  { value: '4.2M+', label: 'Screening calls made' },
  { value: '94%', label: 'Candidate satisfaction' },
  { value: '73%', label: 'Time saved per hire' },
  { value: '38min', label: 'Avg. time to screen' },
]

const testimonials = [
  { name: 'Priya Nair', role: 'Head of Talent, Stripe', quote: 'Resonance cut our time-to-screen from 3 weeks to 48 hours. Our recruiters now focus only on closing — the AI handles everything before that.', stars: 5 },
  { name: 'Marcus Webb', role: 'VP People, Notion', quote: 'The multilingual support was a game changer for our EMEA hiring. We went from needing 6 regional recruiters to running everything from one team.', stars: 5 },
  { name: 'Lena Hoffmann', role: 'Recruiting Lead, Figma', quote: 'Candidates actually rate the AI calls higher than our human screens — it\'s more consistent, more patient, and never runs late.', stars: 5 },
]

const pricingPlans = [
  { tier: 'Starter', price: '$299', period: '/ month', description: 'Perfect for small teams running up to 50 hires a year.', features: ['Up to 200 screening calls/month', 'English + 5 languages', 'Basic ATS integration (1 platform)', 'Call transcripts & playback', 'Email support'], cta: 'Start free trial' },
  { tier: 'Pro', price: '$799', period: '/ month', description: 'For scaling teams who need full automation and integrations.', features: ['Up to 1,000 screening calls/month', '40+ languages supported', 'Unlimited ATS integrations', 'Real-time scoring & rubrics', 'Auto-scheduling (Google, Outlook)', 'Priority support + Slack channel'], cta: 'Start free trial', highlight: true, badge: 'Most popular' },
  { tier: 'Enterprise', price: 'Custom', period: 'pricing', description: 'Custom deployments for high-volume, compliance-heavy orgs.', features: ['Unlimited screening calls', 'Custom voice & persona', 'SSO + advanced security (SOC 2)', 'Dedicated success manager', 'Custom ATS & HRIS builds', 'SLA + uptime guarantees'], cta: 'Talk to sales' },
]

const faqs = [
  { q: 'How natural does the AI sound on calls?', a: 'Extremely. Resonance uses the latest conversational AI models with natural speech patterns, appropriate pauses, and contextual follow-up questions. In blind tests, candidates rated the AI calls 4.6/5 — comparable to human recruiters.' },
  { q: "What happens if a candidate doesn't answer?", a: 'Resonance automatically retries at different times of day (up to 3 attempts), sends an SMS/email nudge, and offers a self-schedule link for async video screening as a fallback.' },
  { q: 'Can I customize the screening questions?', a: 'Completely. You define the question set, the order, and the rubric. You can also set branching logic — if a candidate says X, the AI follows up with Y. Templates for common roles are provided out of the box.' },
  { q: 'Is candidate data stored securely?', a: 'Yes. Resonance is SOC 2 Type II certified, GDPR compliant, and all call recordings and transcripts are encrypted at rest and in transit.' },
  { q: 'Which ATS platforms do you integrate with?', a: 'We support 40+ platforms including Greenhouse, Lever, Workday, Ashby, SmartRecruiters, Jobvite, and more.' },
  { q: 'How long does setup take?', a: 'Most teams are live within 24 hours. Connect your ATS, configure your question set, and Resonance is ready to start calling. No engineering work required.' },
]

// ─── SUB-COMPONENTS ────────────────────────────────────────────────────────────

function SectionTag({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 border text-xs font-semibold tracking-widest uppercase px-4 py-2 rounded-full mb-6"
      style={{ background: '#EEF0FF', borderColor: '#C7D2FE', color: '#6C47FF' }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#6C47FF' }} />
      {children}
    </div>
  )
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`border rounded-xl overflow-hidden transition-colors duration-200 ${open ? 'border-[#C7D2FE]' : 'border-[#E5E7EB] hover:border-[#C7D2FE]'
      }`}>
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 text-left bg-white hover:bg-[#F9FAFB] transition-colors duration-200">
        <span className="font-semibold text-[#111827] text-base pr-4">{q}</span>
        <ChevronDown className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180 text-[#6C47FF]' : 'text-[#9CA3AF]'}`} />
      </button>
      {open && (
        <div className="px-6 py-5 border-t border-[#F3F4F6] bg-[#F9FAFB]">
          <p className="text-[#6B7280] text-sm leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  )
}

// ─── PAGE ──────────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <main className="bg-white text-[#111827] overflow-hidden">
      <Navbar />

      {/* ── HERO ──────────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-24 pb-20 bg-white">
        {/* Grid pattern */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: 'linear-gradient(rgba(108,71,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(108,71,255,0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
        {/* Top radial */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(108,71,255,0.06) 0%, transparent 70%)'
        }} />
        {/* Orbs */}
        <div className="absolute top-1/3 -left-40 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-30" style={{ background: '#7C3AED' }} />
        <div className="absolute bottom-1/4 -right-40 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-20" style={{ background: '#4F46E5' }} />

        <div className="relative max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-16 items-center">
          {/* Copy */}
          <div>
            <div className="inline-flex items-center gap-2 border text-xs font-semibold tracking-widest uppercase px-4 py-2 rounded-full mb-8 animate-pulse"
              style={{ background: '#EEF0FF', borderColor: '#C7D2FE', color: '#6C47FF' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-[#6C47FF]" />
              AI Recruiter Agent · Now in Beta
            </div>

            <h1 className="font-extrabold text-5xl md:text-6xl xl:text-7xl text-[#111827] leading-[1.05] tracking-tight mb-6">
              Your AI recruiter
              <br />
              <span style={{
                background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                calls candidates
              </span>
              <br />
              while you sleep.
            </h1>

            <p className="text-[#6B7280] text-lg md:text-xl leading-relaxed max-w-lg mb-10">
              Import a candidate list. Resonance places the call, runs the screening interview, scores every answer, and books the next round — fully automated.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/sign-up"
                className="group flex items-center justify-center gap-2 text-white font-bold text-base px-8 py-4 rounded-xl transition-all duration-200 hover:opacity-90 hover:shadow-lg"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', boxShadow: '0 4px 16px rgba(108,71,255,0.3)' }}>
                Start screening free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="group flex items-center justify-center gap-2 text-[#374151] font-medium text-base px-8 py-4 rounded-xl border border-[#E5E7EB] hover:border-[#C7D2FE] hover:bg-[#F9FAFB] transition-all duration-200">
                <PlayCircle className="w-5 h-5 text-[#6C47FF]" />
                Watch a live call
              </button>
            </div>

            {/* Trust strip */}
            <div className="mt-10 flex items-center gap-6 text-xs font-medium text-[#9CA3AF]">
              <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-[#6C47FF]" /> SOC 2 Certified</span>
              <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-[#6C47FF]" /> GDPR Compliant</span>
              <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-[#6C47FF]" /> 500+ companies</span>
            </div>
          </div>

          {/* Visual */}
          <div className="flex justify-center lg:justify-end">
            <HeroVisual />
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[#9CA3AF] animate-bounce">
          <span className="text-xs tracking-widest">scroll</span>
          <ChevronDown className="w-4 h-4" />
        </div>
      </section>

      {/* ── STATS TICKER ────────────────────────────────────────────────────── */}
      <div className="border-y border-[#E5E7EB] bg-[#F9FAFB] py-5 overflow-hidden">
        <div className="flex whitespace-nowrap" style={{ animation: 'ticker 25s linear infinite' }}>
          {[...stats, ...stats].map((s, i) => (
            <div key={i} className="flex items-center gap-12 mx-12">
              <div className="flex items-center gap-4">
                <span className="font-extrabold text-3xl text-[#6C47FF]">{s.value}</span>
                <span className="text-[#6B7280] text-sm">{s.label}</span>
              </div>
              <span className="text-[#D1D5DB] text-2xl">·</span>
            </div>
          ))}
        </div>
        <style jsx>{`@keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }`}</style>
      </div>

      {/* ── HOW IT WORKS ────────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-28 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <SectionTag>How it works</SectionTag>
            <h2 className="font-extrabold text-4xl md:text-5xl text-[#111827] leading-tight">
              Three steps to a <span style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>screened candidate.</span>
            </h2>
            <p className="text-[#6B7280] text-lg mt-4 max-w-xl mx-auto">From import to interview scheduled in under 48 hours — with zero recruiter hours spent.</p>
          </div>

          <div className="relative grid md:grid-cols-3 gap-8">
            {/* Connector */}
            <div className="hidden md:block absolute top-14 left-[calc(16.66%+24px)] right-[calc(16.66%+24px)] h-px"
              style={{ background: 'linear-gradient(90deg, transparent, #C7D2FE, transparent)' }} />

            {steps.map((step, i) => (
              <div key={i} className="group bg-white border border-[#E5E7EB] rounded-2xl p-8 hover:border-[#C7D2FE] hover:shadow-lg transition-all duration-300 flex flex-col gap-5"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div className="flex items-start justify-between">
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300"
                    style={{ background: '#EEF0FF' }}>
                    <step.icon className="w-6 h-6 text-[#6C47FF]" />
                  </div>
                  <span className="font-extrabold text-5xl leading-none" style={{ color: '#EEF0FF' }}>{step.number}</span>
                </div>
                <div>
                  <h3 className="font-bold text-xl text-[#111827] mb-3">{step.title}</h3>
                  <p className="text-[#6B7280] text-sm leading-relaxed">{step.description}</p>
                </div>
                <div className="mt-auto pt-4 border-t border-[#F3F4F6]">
                  <p className="text-xs font-medium text-[#6C47FF]">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ────────────────────────────────────────────────────────── */}
      <section id="features" className="py-28 px-6" style={{ background: '#F9FAFB' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <SectionTag>Features</SectionTag>
            <h2 className="font-extrabold text-4xl md:text-5xl text-[#111827] leading-tight">
              Everything your recruiting team needs — <span style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>automated.</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="group rounded-2xl p-7 bg-white border border-[#E5E7EB] hover:border-[#C7D2FE] hover:-translate-y-1 transition-all duration-300"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300"
                  style={{ background: f.light }}>
                  <f.icon className="w-5 h-5" style={{ color: f.accent }} />
                </div>
                <h3 className="font-bold text-[#111827] text-lg mb-3">{f.title}</h3>
                <p className="text-[#6B7280] text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────────────────────── */}
      <section className="py-28 px-6 bg-white border-y border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <SectionTag>Social proof</SectionTag>
            <h2 className="font-extrabold text-4xl md:text-5xl text-[#111827]">
              Trusted by recruiting teams at <span style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>world-class companies.</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white border border-[#E5E7EB] rounded-2xl p-7 hover:border-[#C7D2FE] hover:shadow-md transition-all duration-300"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div className="flex gap-1 mb-5">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-[#374151] text-sm leading-relaxed mb-6 italic">&laquo;{t.quote}&raquo;</p>
                <div className="flex items-center gap-3 pt-4 border-t border-[#F3F4F6]">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-[#111827] text-sm font-semibold">{t.name}</p>
                    <p className="text-[#9CA3AF] text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Stat callout */}
          <div className="mt-12 grid sm:grid-cols-3 gap-6">
            {[
              { icon: Clock, stat: '73%', label: 'reduction in time-to-screen' },
              { icon: TrendingUp, stat: '2.4×', label: 'more candidates reviewed per recruiter' },
              { icon: Users, stat: '94%', label: 'candidate satisfaction score' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 rounded-xl px-6 py-5 border border-[#E5E7EB]"
                style={{ background: '#F9FAFB' }}>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: '#EEF0FF' }}>
                  <item.icon className="w-5 h-5 text-[#6C47FF]" />
                </div>
                <div>
                  <p className="font-extrabold text-2xl text-[#6C47FF]">{item.stat}</p>
                  <p className="text-[#6B7280] text-xs">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ─────────────────────────────────────────────────────────── */}
      <section id="pricing" className="py-28 px-6" style={{ background: '#F9FAFB' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <SectionTag>Pricing</SectionTag>
            <h2 className="font-extrabold text-4xl md:text-5xl text-[#111827]">
              Simple pricing. <span style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>No surprises.</span>
            </h2>
            <p className="text-[#6B7280] text-lg mt-4 max-w-md mx-auto">All plans include a 14-day free trial. No credit card required.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {pricingPlans.map((plan, i) => <PricingCard key={i} {...plan} />)}
          </div>
          <p className="text-center text-[#9CA3AF] text-sm mt-8">All prices in USD. Annual billing available at 20% off.</p>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────────── */}
      <section id="faq" className="py-28 px-6 bg-white border-t border-[#E5E7EB]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <SectionTag>FAQ</SectionTag>
            <h2 className="font-extrabold text-4xl text-[#111827]">Common questions.</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => <FAQItem key={i} {...faq} />)}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ──────────────────────────────────────────────────────── */}
      <section className="py-28 px-6 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)' }}>
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(255,255,255,0.05)' }} />

        <div className="relative max-w-4xl mx-auto text-center">
          <h2 className="font-extrabold text-5xl md:text-6xl text-white leading-tight mb-6">
            Stop scheduling screens.<br />Start hiring faster.
          </h2>
          <p className="text-purple-200 text-xl leading-relaxed max-w-xl mx-auto mb-12">
            Join 500+ companies using Resonance to automate their recruiting pipeline. Your first 14 days are on us.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up"
              className="group flex items-center justify-center gap-2 bg-white font-bold text-lg px-10 py-5 rounded-xl hover:bg-purple-50 transition-all duration-200"
              style={{ color: '#6C47FF' }}>
              Start your free trial <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="flex items-center justify-center gap-2 border border-white/30 text-white font-medium text-lg px-10 py-5 rounded-xl hover:bg-white/10 transition-all duration-200">
              Talk to sales
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-[#E5E7EB] bg-white px-6 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-5 gap-10 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <ResonanceLogo />
                {/* <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                  style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                  <span className="font-extrabold text-sm">R</span>
                </div> */}
                <span className="font-extrabold text-xl text-[#111827]">Resonance</span>
              </div>
              <p className="text-[#6B7280] text-sm leading-relaxed max-w-xs">AI-powered voice agents that automate candidate screening, interview scheduling, and scoring.</p>
              <div className="flex gap-4 mt-6">
                {['Twitter', 'LinkedIn', 'GitHub'].map(s => (
                  <a key={s} href="#" className="text-[#9CA3AF] text-xs hover:text-[#6C47FF] transition-colors duration-200">{s}</a>
                ))}
              </div>
            </div>
            {[
              { heading: 'Product', links: ['How it works', 'Features', 'Pricing', 'Changelog'] },
              { heading: 'Company', links: ['About', 'Blog', 'Careers', 'Press'] },
              { heading: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Cookies'] },
            ].map(col => (
              <div key={col.heading}>
                <p className="text-xs font-bold text-[#6C47FF] tracking-widest uppercase mb-4">{col.heading}</p>
                <div className="space-y-3">
                  {col.links.map(l => (
                    <a key={l} href="#" className="block text-[#6B7280] text-sm hover:text-[#111827] transition-colors duration-200">{l}</a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-[#E5E7EB] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[#9CA3AF] text-xs">© 2025 Resonance AI, Inc. All rights reserved.</p>
            <p className="text-[#9CA3AF] text-xs">Made for recruiters who value their time.</p>
          </div>
        </div>
      </footer>
    </main>
  )
}