'use client'
import { Check } from 'lucide-react'

interface PricingCardProps {
    tier: string; price: string; period: string; description: string
    features: string[]; cta: string; highlight?: boolean; badge?: string
}

export default function PricingCard({ tier, price, period, description, features, cta, highlight = false, badge }: PricingCardProps) {
    return (
        <div className={`relative rounded-2xl p-8 flex flex-col gap-6 transition-all duration-300 hover:-translate-y-1 border ${highlight
                ? 'border-[#6C47FF] bg-white'
                : 'border-[#E5E7EB] bg-white hover:border-[#C7D2FE]'
            }`} style={{
                boxShadow: highlight
                    ? '0 8px 32px rgba(108,71,255,0.2), 0 2px 8px rgba(0,0,0,0.06)'
                    : '0 2px 8px rgba(0,0,0,0.06)'
            }}>
            {badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-white text-xs font-bold px-4 py-1 rounded-full"
                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                    {badge}
                </div>
            )}

            <div>
                <p className={`text-xs font-bold tracking-widest uppercase mb-3 ${highlight ? 'text-[#6C47FF]' : 'text-[#9CA3AF]'}`}>
                    {tier}
                </p>
                <div className="flex items-end gap-2">
                    <span className="font-extrabold text-5xl text-[#111827]">{price}</span>
                    <span className="text-[#9CA3AF] text-sm mb-2">{period}</span>
                </div>
                <p className="text-[#6B7280] text-sm mt-2 leading-relaxed">{description}</p>
            </div>

            <div className="flex-1 space-y-3">
                {features.map(f => (
                    <div key={f} className="flex items-start gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${highlight ? 'bg-[#EEF0FF]' : 'bg-[#F3F4F6]'
                            }`}>
                            <Check className={`w-3 h-3 ${highlight ? 'text-[#6C47FF]' : 'text-[#6B7280]'}`} />
                        </div>
                        <span className="text-[#374151] text-sm leading-snug">{f}</span>
                    </div>
                ))}
            </div>

            <a href="#" className={`text-center text-sm font-semibold px-6 py-3 rounded-xl transition-all duration-200 ${highlight
                    ? 'text-white hover:opacity-90'
                    : 'text-[#6C47FF] bg-[#EEF0FF] hover:bg-[#E0E7FF] border border-[#C7D2FE]'
                }`} style={highlight ? { background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' } : {}}>
                {cta}
            </a>
        </div>
    )
}