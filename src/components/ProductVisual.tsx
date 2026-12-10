import { useId, useState } from 'react';
import { Package } from 'lucide-react';
import { VectorProductKind } from '../types/store';

export type VisualAngle = 'studio' | 'detail' | 'profile';

interface ProductVisualProps {
  title: string;
  imageUrl?: string;
  vectorKind?: VectorProductKind;
  colorHex?: string;
  accentHex?: string;
  angle?: VisualAngle;
  zoomed?: boolean;
  className?: string;
  imgClassName?: string;
}

const ANGLE_CLASS: Record<VisualAngle, string> = {
  studio: 'scale-100 object-center',
  detail: 'scale-[1.32] object-center',
  profile: 'scale-[1.14] object-[68%_42%]',
};

function StudioVectorArtwork({
  kind,
  primary,
  accent,
  uid,
}: {
  kind: VectorProductKind;
  primary: string;
  accent: string;
  uid: string;
}) {
  return (
    <svg
      viewBox="0 0 400 300"
      className="h-full w-full select-none"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#F4F6F9" />
          <stop offset="100%" stopColor="#E6EAF0" />
        </radialGradient>
        <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.22" />
          <stop offset="65%" stopColor="#0F172A" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-steel`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E5E9F0" />
          <stop offset="45%" stopColor="#B8C0CC" />
          <stop offset="75%" stopColor="#DDE2EA" />
          <stop offset="100%" stopColor="#8E98A8" />
        </linearGradient>
        <linearGradient id={`${uid}-sheen`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id={`${uid}-softShade`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.16" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${uid}-bg)`} />

      {kind === 'watch' && (
        <g>
          <ellipse cx="200" cy="252" rx="76" ry="13" fill={`url(#${uid}-shadow)`} />
          {/* Top & bottom leather/fluoro straps */}
          <rect x="171" y="34" width="58" height="72" rx="10" fill="#1F242C" />
          <rect x="176" y="34" width="48" height="72" rx="8" fill="#2A303B" />
          <rect x="171" y="194" width="58" height="62" rx="10" fill="#1F242C" />
          <rect x="176" y="194" width="48" height="62" rx="8" fill="#2A303B" />
          {/* Stitch lines */}
          <line x1="181" y1="42" x2="181" y2="96" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="219" y1="42" x2="219" y2="96" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="181" y1="204" x2="181" y2="248" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="219" y1="204" x2="219" y2="248" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
          {/* Lugs */}
          <path d="M161 92 L173 84 L173 116 L158 122 Z" fill={`url(#${uid}-steel)`} />
          <path d="M239 92 L227 84 L227 116 L242 122 Z" fill={`url(#${uid}-steel)`} />
          <path d="M161 208 L173 216 L173 184 L158 178 Z" fill={`url(#${uid}-steel)`} />
          <path d="M239 208 L227 216 L227 184 L242 178 Z" fill={`url(#${uid}-steel)`} />
          {/* Crown & pushers */}
          <rect x="256" y="141" width="11" height="18" rx="3" fill={`url(#${uid}-steel)`} />
          <rect x="250" y="116" width="8" height="11" rx="2" fill={`url(#${uid}-steel)`} transform="rotate(-24 250 116)" />
          <rect x="250" y="173" width="8" height="11" rx="2" fill={`url(#${uid}-steel)`} transform="rotate(24 250 173)" />
          {/* Case & bezel */}
          <circle cx="200" cy="150" r="61" fill={`url(#${uid}-steel)`} />
          <circle cx="200" cy="150" r="55" fill="#F1F4F8" />
          <circle cx="200" cy="150" r="52" fill={primary} />
          <circle cx="200" cy="150" r="52" fill={`url(#${uid}-sheen)`} />
          {/* Subtle inner minute ring */}
          <circle cx="200" cy="150" r="45" fill="none" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="0.8" />
          {/* Baton hour indices */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <rect
              key={deg}
              x={deg % 90 === 0 ? 198.4 : 199.1}
              y={104}
              width={deg % 90 === 0 ? 3.2 : 1.8}
              height={deg % 90 === 0 ? 10 : 6}
              rx="1"
              fill="#F8FAFC"
              fillOpacity={deg % 90 === 0 ? 0.95 : 0.65}
              transform={`rotate(${deg} 200 150)`}
            />
          ))}
          {/* Activity sub-dial */}
          <circle cx="200" cy="172" r="13" fill="#0F172A" fillOpacity="0.28" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="0.9" />
          <path d="M200 162 A10 10 0 1 1 191.5 177" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="200" y1="172" x2="205" y2="167" stroke="#F8FAFC" strokeWidth="1.4" strokeLinecap="round" />
          {/* Hands */}
          <line x1="200" y1="154" x2="177" y2="132" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="200" y1="155" x2="227" y2="126" stroke="#F8FAFC" strokeWidth="2.3" strokeLinecap="round" />
          <line x1="200" y1="158" x2="221" y2="164" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="200" cy="150" r="3.6" fill="#F8FAFC" />
          <circle cx="200" cy="150" r="1.4" fill="#1E293B" />
          {/* Sapphire glare slice */}
          <path d="M158 122 A52 52 0 0 1 240 118 L170 184 A52 52 0 0 1 158 122 Z" fill="#FFFFFF" fillOpacity="0.09" />
        </g>
      )}

      {kind === 'shirt' && (
        <g>
          <ellipse cx="200" cy="256" rx="95" ry="12" fill={`url(#${uid}-shadow)`} />
          {/* Left & right sleeves */}
          <path d="M138 76 L92 104 L68 214 L98 221 L126 138 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.1" />
          <path d="M262 76 L308 104 L332 214 L302 221 L274 138 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.1" />
          <path d="M138 76 L92 104 L68 214 L98 221 L126 138 Z" fill={`url(#${uid}-softShade)`} />
          <path d="M262 76 L308 104 L332 214 L302 221 L274 138 Z" fill={`url(#${uid}-softShade)`} />
          {/* Cuffs */}
          <rect x="67" y="206" width="31" height="14" rx="2" fill={primary} stroke="#0F172A" strokeOpacity="0.16" transform="rotate(13 82 213)" />
          <rect x="302" y="206" width="31" height="14" rx="2" fill={primary} stroke="#0F172A" strokeOpacity="0.16" transform="rotate(-13 317 213)" />
          {/* Torso */}
          <path d="M138 76 L172 60 L228 60 L262 76 L266 238 Q200 250 134 238 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.12" />
          <path d="M138 76 L172 60 L228 60 L262 76 L266 238 Q200 250 134 238 Z" fill={`url(#${uid}-softShade)`} />
          {/* Collar interior */}
          <path d="M172 60 Q200 72 228 60 L222 50 Q200 56 178 50 Z" fill="#0F172A" fillOpacity="0.16" />
          {/* Placket */}
          <rect x="193" y="72" width="14" height="170" fill="#FFFFFF" fillOpacity="0.18" stroke="#0F172A" strokeOpacity="0.1" strokeWidth="0.9" />
          {/* Collar wings */}
          <path d="M172 56 L199 82 L176 96 L163 66 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.18" />
          <path d="M228 56 L201 82 L224 96 L237 66 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.18" />
          {/* Chest pocket */}
          <path d="M219 109 H248 V138 L233.5 144 L219 138 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.18" />
          <line x1="220" y1="114" x2="247" y2="114" stroke="#0F172A" strokeOpacity="0.14" strokeWidth="0.9" />
          {/* Buttons */}
          {[94, 122, 150, 178, 206].map((y) => (
            <circle key={y} cx="200" cy={y} r="2.7" fill="#F8FAFC" stroke="#475569" strokeOpacity="0.45" strokeWidth="0.9" />
          ))}
        </g>
      )}

      {kind === 'denim' && (
        <g>
          <ellipse cx="200" cy="264" rx="76" ry="11" fill={`url(#${uid}-shadow)`} />
          {/* Legs & waist */}
          <path
            d="M142 46 H258 L266 254 H217 L200 134 L183 254 H134 Z"
            fill={primary}
            stroke="#0F172A"
            strokeOpacity="0.16"
          />
          <path
            d="M142 46 H258 L266 254 H217 L200 134 L183 254 H134 Z"
            fill={`url(#${uid}-sheen)`}
          />
          {/* Waistband */}
          <rect x="142" y="46" width="116" height="17" fill={primary} stroke={accent} strokeOpacity="0.55" strokeWidth="1" />
          {/* Belt loops */}
          {[149, 176, 222, 249].map((x) => (
            <rect key={x} x={x} y="44" width="5" height="20" rx="1" fill={primary} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="0.8" />
          ))}
          {/* Top button & fly seam */}
          <circle cx="200" cy="54.5" r="3.8" fill={accent} stroke="#0F172A" strokeOpacity="0.35" strokeWidth="0.8" />
          <path d="M200 63 V108 Q200 116 211 116" fill="none" stroke={accent} strokeWidth="1.2" strokeDasharray="2.5 2" strokeOpacity="0.85" />
          {/* Scoop front pockets */}
          <path d="M142 94 Q167 93 173 64" fill="none" stroke={accent} strokeWidth="1.2" strokeOpacity="0.8" />
          <path d="M258 94 Q233 93 227 64" fill="none" stroke={accent} strokeWidth="1.2" strokeOpacity="0.8" />
          {/* Coin pocket */}
          <path d="M234 73 H250 V84 H234 Z" fill="none" stroke={accent} strokeWidth="1" strokeOpacity="0.7" />
          {/* Subtle thigh fade & cuffs */}
          <rect x="147" y="114" width="24" height="68" rx="12" fill="#FFFFFF" fillOpacity="0.06" />
          <rect x="229" y="114" width="24" height="68" rx="12" fill="#FFFFFF" fillOpacity="0.06" />
          <rect x="134" y="246" width="49" height="8" fill="#0F172A" fillOpacity="0.2" stroke={accent} strokeOpacity="0.6" strokeWidth="0.9" />
          <rect x="217" y="246" width="49" height="8" fill="#0F172A" fillOpacity="0.2" stroke={accent} strokeOpacity="0.6" strokeWidth="0.9" />
        </g>
      )}

      {kind === 'hoodie' && (
        <g>
          <ellipse cx="200" cy="256" rx="98" ry="12" fill={`url(#${uid}-shadow)`} />
          {/* Hood */}
          <path d="M160 80 Q156 38 200 36 Q244 38 240 80 L226 96 H174 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.16" />
          <path d="M174 82 Q200 50 226 82 Q200 98 174 82 Z" fill={accent} fillOpacity="0.65" />
          {/* Sleeves */}
          <path d="M134 78 L86 112 L68 214 L101 220 L127 146 Z" fill={primary} />
          <path d="M266 78 L314 112 L332 214 L299 220 L273 146 Z" fill={primary} />
          <path d="M134 78 L86 112 L68 214 L101 220 L127 146 Z" fill={`url(#${uid}-softShade)`} />
          <path d="M266 78 L314 112 L332 214 L299 220 L273 146 Z" fill={`url(#${uid}-softShade)`} />
          {/* Body */}
          <path d="M134 78 L174 72 H226 L266 78 L272 232 H128 Z" fill={primary} />
          <path d="M134 78 L174 72 H226 L266 78 L272 232 H128 Z" fill={`url(#${uid}-sheen)`} />
          {/* Ribbed waist & cuffs */}
          <rect x="131" y="220" width="138" height="19" rx="3" fill={primary} stroke="#0F172A" strokeOpacity="0.22" />
          <rect x="68" y="206" width="33" height="14" rx="2" fill={primary} stroke="#0F172A" strokeOpacity="0.22" transform="rotate(10 84 213)" />
          <rect x="299" y="206" width="33" height="14" rx="2" fill={primary} stroke="#0F172A" strokeOpacity="0.22" transform="rotate(-10 315 213)" />
          {/* Kangaroo pocket */}
          <path d="M161 168 H239 L248 212 H152 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.2" strokeWidth="1.2" />
          <path d="M161 168 L152 212 M239 168 L248 212" stroke="#0F172A" strokeOpacity="0.28" strokeWidth="1.6" />
          {/* Seam highlight */}
          <path d="M162 84 Q200 105 238 84" fill="none" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.4" />
        </g>
      )}

      {kind === 'runner' && (
        <g>
          <ellipse cx="204" cy="222" rx="134" ry="15" fill={`url(#${uid}-shadow)`} />
          {/* Upper knit silhouette */}
          <path
            d="M84 176 L96 112 Q104 102 118 112 Q144 134 172 114 L208 98 Q220 94 234 112 L272 146 Q312 152 326 172 L322 186 L84 188 Z"
            fill={primary}
          />
          <path
            d="M84 176 L96 112 Q104 102 118 112 Q144 134 172 114 L208 98 Q220 94 234 112 L272 146 Q312 152 326 172 L322 186 L84 188 Z"
            fill={`url(#${uid}-sheen)`}
          />
          {/* Heel counter accent */}
          <path d="M84 174 L95 124 Q118 134 126 176 Z" fill={accent} fillOpacity="0.28" />
          {/* Dynamic side stripe */}
          <path d="M144 171 L212 132 L228 138 L168 173 Z" fill={accent} fillOpacity="0.92" />
          {/* Laces */}
          {[
            [202, 108, 218, 104],
            [216, 120, 232, 115],
            [230, 131, 246, 126],
            [244, 141, 260, 136],
          ].map(([x1, y1, x2, y2], idx) => (
            <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" />
          ))}
          {/* Knit ventilation dots */}
          {[268, 279, 290, 274, 285, 296].map((x, idx) => (
            <circle key={idx} cx={x} cy={idx < 3 ? 160 : 168} r="1.5" fill="#FFFFFF" fillOpacity="0.35" />
          ))}
          {/* Sculpted rocker foam midsole */}
          <path
            d="M74 182 Q132 178 214 176 Q284 174 332 169 Q336 184 316 196 Q256 212 166 212 Q102 212 76 200 Z"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1"
          />
          <path d="M88 192 Q184 196 312 181" fill="none" stroke="#DCE2EC" strokeWidth="2.5" strokeLinecap="round" />
          {/* Outsole rubber */}
          <path
            d="M78 200 Q112 214 172 214 Q264 214 322 194 L320 200 Q260 220 170 220 Q108 220 79 206 Z"
            fill="#1E293B"
          />
        </g>
      )}

      {kind === 'boot' && (
        <g>
          <ellipse cx="204" cy="236" rx="126" ry="14" fill={`url(#${uid}-shadow)`} />
          {/* Pull tabs */}
          <path d="M110 74 Q112 58 122 60 L125 78 Z" fill={accent} />
          <path d="M196 76 Q204 60 212 64 L208 82 Z" fill={accent} />
          {/* Boot suede upper */}
          <path
            d="M112 76 H208 L216 146 Q244 166 296 174 Q326 179 324 202 L318 210 H102 L106 168 Z"
            fill={primary}
          />
          <path
            d="M112 76 H208 L216 146 Q244 166 296 174 Q326 179 324 202 L318 210 H102 L106 168 Z"
            fill={`url(#${uid}-sheen)`}
          />
          {/* Elastic side gusset */}
          <path d="M138 78 H181 L176 154 Q158 164 142 154 Z" fill={accent} />
          {[144, 150, 156, 162, 168, 174].map((x) => (
            <line key={x} x1={x} y1="80" x2={x - 1} y2="155" stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="1" />
          ))}
          {/* Heel seam curve */}
          <path d="M104 198 Q144 194 162 210" fill="none" stroke="#0F172A" strokeOpacity="0.28" strokeWidth="1.2" />
          {/* Welt & stacked heel outsole */}
          <path d="M100 208 H324 V217 H204 L182 222 V232 H100 Z" fill="#18181B" />
          <line x1="100" y1="211" x2="324" y2="211" stroke="#A16207" strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="3 2" />
        </g>
      )}

      {kind === 'lamp' && (
        <g>
          <ellipse cx="198" cy="252" rx="92" ry="12" fill={`url(#${uid}-shadow)`} />
          {/* Warm soft subtle light cone */}
          <polygon points="222,124 298,124 328,248 188,248" fill="#FEF3C7" fillOpacity="0.34" />
          {/* Weighted cylindrical base */}
          <rect x="116" y="232" width="102" height="16" rx="4" fill={primary} />
          <rect x="116" y="232" width="102" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.16" />
          {/* Rotary brass dimmer knob */}
          <rect x="134" y="224" width="14" height="8" rx="2" fill={accent} />
          {/* Articulated stem */}
          <line x1="168" y1="232" x2="144" y2="142" stroke={primary} strokeWidth="7" strokeLinecap="round" />
          <line x1="144" y1="142" x2="238" y2="86" stroke={primary} strokeWidth="6" strokeLinecap="round" />
          {/* Brass pivot joints */}
          <circle cx="144" cy="142" r="7" fill={accent} />
          <circle cx="144" cy="142" r="2.6" fill={primary} />
          <circle cx="238" cy="86" r="5.5" fill={accent} />
          {/* Asymmetric architectural shade */}
          <path d="M228 84 L290 100 L302 128 L216 124 Z" fill={primary} />
          <path d="M228 84 L290 100 L302 128 L216 124 Z" fill={`url(#${uid}-sheen)`} />
          <ellipse cx="259" cy="126" rx="42" ry="5" fill="#FEF9C3" stroke={primary} strokeWidth="1.2" />
        </g>
      )}

      {kind === 'kettle' && (
        <g>
          <ellipse cx="200" cy="250" rx="108" ry="13" fill={`url(#${uid}-shadow)`} />
          {/* Digital PID base */}
          <rect x="128" y="226" width="144" height="20" rx="5" fill="#181C22" />
          <rect x="130" y="227" width="140" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.12" />
          <rect x="148" y="233" width="22" height="7" rx="1.5" fill="#0F172A" stroke="#334155" strokeWidth="0.7" />
          <circle cx="248" cy="236" r="5.5" fill="#334155" stroke="#64748B" strokeWidth="1" />
          {/* Gooseneck spout */}
          <path
            d="M150 206 C112 204, 114 146, 94 108 L84 103 L91 96 L104 105 C124 142, 124 189, 152 190 Z"
            fill={primary}
            stroke="#0F172A"
            strokeOpacity="0.18"
          />
          {/* Balanced handle */}
          <path
            d="M250 118 H282 C294 118, 297 132, 294 152 L286 206 C284 214, 276 216, 272 206 L278 144 C279 135, 275 131, 250 131 Z"
            fill={accent}
          />
          {/* Kettle tapered body */}
          <path d="M156 104 H244 L256 226 H144 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.14" />
          <path d="M156 104 H244 L256 226 H144 Z" fill={`url(#${uid}-sheen)`} />
          {/* Lid & walnut-tone finial knob */}
          <rect x="152" y="96" width="96" height="9" rx="3" fill={primary} stroke="#0F172A" strokeOpacity="0.2" />
          <rect x="194" y="88" width="12" height="8" fill="#1E293B" />
          <rect x="184" y="79" width="32" height="10" rx="4" fill={accent} />
        </g>
      )}

      {kind === 'backpack' && (
        <g>
          <ellipse cx="200" cy="258" rx="84" ry="12" fill={`url(#${uid}-shadow)`} />
          {/* Top grab loop */}
          <path d="M178 58 Q178 38 200 38 Q222 38 222 58" fill="none" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
          {/* Side bottle pockets hint */}
          <rect x="122" y="168" width="12" height="62" rx="5" fill={primary} stroke="#0F172A" strokeOpacity="0.2" />
          <rect x="266" y="168" width="12" height="62" rx="5" fill={primary} stroke="#0F172A" strokeOpacity="0.2" />
          {/* Main architectural body */}
          <rect x="129" y="54" width="142" height="196" rx="22" fill={primary} stroke="#0F172A" strokeOpacity="0.16" />
          <rect x="129" y="54" width="142" height="196" rx="22" fill={`url(#${uid}-sheen)`} />
          {/* Top AquaGuard zip seam */}
          <path d="M138 96 Q200 84 262 96" fill="none" stroke="#0F172A" strokeOpacity="0.45" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="195" y="87" width="10" height="5" rx="1.5" fill={accent} />
          {/* Lower gusset front pocket */}
          <rect x="145" y="148" width="110" height="84" rx="12" fill={primary} stroke="#0F172A" strokeOpacity="0.22" strokeWidth="1.2" />
          <line x1="156" y1="168" x2="244" y2="168" stroke="#0F172A" strokeOpacity="0.4" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="228" y="164" width="11" height="4" rx="1.5" fill={accent} />
          {/* Minimal woven badge detail */}
          <rect x="188" y="118" width="24" height="7" rx="1.5" fill={accent} fillOpacity="0.72" />
        </g>
      )}

      {kind === 'smartphone' && (
        <g>
          <ellipse cx="200" cy="260" rx="86" ry="12" fill={`url(#${uid}-shadow)`} />
          {/* Front screen unit (left) */}
          <rect x="108" y="46" width="84" height="198" rx="14" fill="#1E242E" stroke="#64748B" strokeWidth="1.5" />
          <rect x="113" y="52" width="74" height="186" rx="10" fill="#0F172A" />
          {/* Display wallpaper gradient */}
          <circle cx="150" cy="140" r="46" fill={accent} fillOpacity="0.28" />
          <circle cx="164" cy="112" r="28" fill="#60A5FA" fillOpacity="0.22" />
          <rect x="143" y="57" width="14" height="4" rx="2" fill="#020617" />
          {/* Rear finish unit (right) */}
          <rect x="208" y="46" width="84" height="198" rx="14" fill={primary} stroke="#0F172A" strokeOpacity="0.22" strokeWidth="1.4" />
          <rect x="208" y="46" width="84" height="198" rx="14" fill={`url(#${uid}-sheen)`} />
          {/* Camera island */}
          <rect x="218" y="56" width="38" height="44" rx="9" fill="#0F172A" fillOpacity="0.18" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1" />
          <circle cx="229" cy="68" r="7.5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx="229" cy="68" r="3" fill={accent} fillOpacity="0.7" />
          <circle cx="229" cy="87" r="7.5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx="229" cy="87" r="3" fill="#334155" />
          <circle cx="246" cy="70" r="3" fill="#FEF3C7" />
          {/* Subtle back geometric accent line */}
          <line x1="250" y1="120" x2="250" y2="220" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
        </g>
      )}

      {kind === 'tablet' && (
        <g>
          <ellipse cx="196" cy="248" rx="124" ry="13" fill={`url(#${uid}-shadow)`} />
          {/* Tablet aluminum body */}
          <rect x="74" y="64" width="224" height="162" rx="12" fill={primary} stroke="#0F172A" strokeOpacity="0.24" strokeWidth="1.6" />
          {/* Thin bezel & OLED display */}
          <rect x="81" y="71" width="210" height="148" rx="8" fill="#0F172A" />
          <path d="M81 180 Q150 110 291 96 V211 Q291 219 283 219 H89 Q81 219 81 211 Z" fill={accent} fillOpacity="0.34" />
          <circle cx="152" cy="134" r="38" fill="#3B82F6" fillOpacity="0.22" />
          <rect x="81" y="71" width="210" height="148" rx="8" fill={`url(#${uid}-sheen)`} />
          {/* Camera dot */}
          <circle cx="186" cy="67.5" r="1.6" fill="#1E293B" />
          {/* Magnetic stylus resting beside */}
          <g transform="rotate(-14 316 150)">
            <rect x="310" y="72" width="11" height="148" rx="5.5" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1" />
            <polygon points="310,218 321,218 315.5,232" fill="#CBD5E1" />
            <polygon points="313.5,227 317.5,227 315.5,232" fill="#1E293B" />
            <rect x="312" y="90" width="7" height="18" rx="2" fill={accent} fillOpacity="0.7" />
          </g>
        </g>
      )}

      {kind === 'earbuds' && (
        <g>
          <ellipse cx="200" cy="248" rx="98" ry="13" fill={`url(#${uid}-shadow)`} />
          {/* Open charging case */}
          <rect x="134" y="132" width="132" height="102" rx="26" fill={primary} stroke="#0F172A" strokeOpacity="0.18" strokeWidth="1.4" />
          <rect x="134" y="132" width="132" height="102" rx="26" fill={`url(#${uid}-sheen)`} />
          {/* Open lid back */}
          <path d="M142 134 C142 74, 258 74, 258 134 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.2" strokeWidth="1.3" />
          <path d="M150 132 C150 86, 250 86, 250 132 Z" fill="#0F172A" fillOpacity="0.12" />
          {/* Case interior wells */}
          <ellipse cx="173" cy="134" rx="18" ry="8" fill="#0F172A" fillOpacity="0.24" />
          <ellipse cx="227" cy="134" rx="18" ry="8" fill="#0F172A" fillOpacity="0.24" />
          {/* Left earbud stem + head */}
          <rect x="167" y="114" width="12" height="44" rx="6" fill={primary} stroke="#0F172A" strokeOpacity="0.22" />
          <ellipse cx="169" cy="112" rx="15" ry="12" fill={primary} stroke="#0F172A" strokeOpacity="0.22" />
          <ellipse cx="155" cy="113" rx="6" ry="8" fill={accent} />
          {/* Right earbud stem + head */}
          <rect x="221" y="114" width="12" height="44" rx="6" fill={primary} stroke="#0F172A" strokeOpacity="0.22" />
          <ellipse cx="231" cy="112" rx="15" ry="12" fill={primary} stroke="#0F172A" strokeOpacity="0.22" />
          <ellipse cx="245" cy="113" rx="6" ry="8" fill={accent} />
          {/* Subtle LED indicator dot */}
          <circle cx="200" cy="182" r="3" fill={accent} />
        </g>
      )}

      {kind === 'sunglasses' && (
        <g>
          <ellipse cx="200" cy="236" rx="124" ry="12" fill={`url(#${uid}-shadow)`} />
          {/* Rear angled temples */}
          <path d="M78 132 L134 102 L144 108 L90 140 Z" fill={primary} fillOpacity="0.86" />
          <path d="M322 132 L266 102 L256 108 L310 140 Z" fill={primary} fillOpacity="0.86" />
          {/* Acetate front frame */}
          <path
            d="M66 122 Q68 110 82 110 H172 Q184 110 189 124 Q200 120 211 124 Q216 110 228 110 H318 Q332 110 334 122 L329 144 Q324 192 268 192 Q222 192 212 146 Q200 139 188 146 Q178 192 132 192 Q76 192 71 144 Z"
            fill={primary}
            stroke="#0F172A"
            strokeOpacity="0.2"
          />
          <path
            d="M66 122 Q68 110 82 110 H172 Q184 110 189 124 Q200 120 211 124 Q216 110 228 110 H318 Q332 110 334 122 L329 144 Q324 192 268 192 Q222 192 212 146 Q200 139 188 146 Q178 192 132 192 Q76 192 71 144 Z"
            fill={`url(#${uid}-sheen)`}
          />
          {/* Left & Right Polarized Lenses */}
          <path
            d="M84 122 H170 Q177 122 177 136 Q172 180 132 180 Q88 180 83 142 Z"
            fill="#142033"
          />
          <path
            d="M230 122 H316 L317 142 Q312 180 268 180 Q228 180 223 136 Q223 122 230 122 Z"
            fill="#142033"
          />
          {/* Lens subtle polarized reflection */}
          <path d="M96 124 L126 124 L94 166 L87 144 Z" fill={accent} fillOpacity="0.22" />
          <path d="M242 124 L272 124 L240 166 L233 144 Z" fill={accent} fillOpacity="0.22" />
          {/* Metal hinge rivets */}
          <rect x="74" y="124" width="5" height="2.4" rx="1" fill="#E2E8F0" />
          <rect x="321" y="124" width="5" height="2.4" rx="1" fill="#E2E8F0" />
        </g>
      )}

      {kind === 'serum' && (
        <g>
          <ellipse cx="200" cy="256" rx="74" ry="12" fill={`url(#${uid}-shadow)`} />
          {/* Amber glass bottle body */}
          <rect x="150" y="122" width="100" height="126" rx="14" fill={primary} stroke="#0F172A" strokeOpacity="0.18" />
          <rect x="150" y="122" width="100" height="126" rx="14" fill={`url(#${uid}-sheen)`} />
          {/* Minimal cream clinical label */}
          <rect x="156" y="144" width="88" height="86" rx="4" fill="#FAF8F5" />
          <line x1="168" y1="164" x2="232" y2="164" stroke="#1E293B" strokeWidth="2" />
          <line x1="168" y1="174" x2="214" y2="174" stroke="#64748B" strokeWidth="1.4" />
          <rect x="168" y="196" width="28" height="4" rx="1" fill={accent} />
          <line x1="168" y1="210" x2="224" y2="210" stroke="#CBD5E1" strokeWidth="1.2" />
          {/* Neck & matte black dropper collar */}
          <rect x="176" y="96" width="48" height="26" rx="3" fill="#1E242D" />
          <rect x="173" y="108" width="54" height="5" rx="2" fill="#334155" />
          {/* Silicone dropper bulb */}
          <path d="M185 96 V66 Q185 48 200 48 Q215 48 215 66 V96 Z" fill="#111827" />
          {/* Subtle glass highlight */}
          <rect x="158" y="128" width="8" height="114" rx="4" fill="#FFFFFF" fillOpacity="0.22" />
        </g>
      )}

      {kind === 'cleanser' && (
        <g>
          <ellipse cx="200" cy="256" rx="76" ry="12" fill={`url(#${uid}-shadow)`} />
          {/* Minimalist tube / frosted pump bottle */}
          <rect x="148" y="98" width="104" height="150" rx="18" fill={primary} stroke="#0F172A" strokeOpacity="0.16" />
          <rect x="148" y="98" width="104" height="150" rx="18" fill={`url(#${uid}-softShade)`} />
          <rect x="162" y="126" width="76" height="96" rx="6" fill="#FFFFFF" fillOpacity="0.88" />
          <rect x="174" y="144" width="38" height="4" rx="1.5" fill={accent} />
          <line x1="174" y1="158" x2="226" y2="158" stroke="#1E293B" strokeWidth="2.2" />
          <line x1="174" y1="168" x2="216" y2="168" stroke="#64748B" strokeWidth="1.5" />
          <line x1="174" y1="196" x2="220" y2="196" stroke="#CBD5E1" strokeWidth="1.4" />
          {/* Pump collar & nozzle */}
          <rect x="182" y="76" width="36" height="22" rx="3" fill="#1E293B" />
          <rect x="193" y="60" width="14" height="16" fill="#CBD5E1" />
          <path d="M188 52 H234 Q242 52 242 60 H188 Z" fill="#1E293B" />
        </g>
      )}

      {kind === 'blocks' && (
        <g>
          <ellipse cx="200" cy="248" rx="126" ry="14" fill={`url(#${uid}-shadow)`} />
          {/* Architectural wood block bridge & towers */}
          <rect x="104" y="162" width="42" height="78" rx="4" fill="#D9B382" stroke="#0F172A" strokeOpacity="0.14" />
          <rect x="254" y="162" width="42" height="78" rx="4" fill="#D9B382" stroke="#0F172A" strokeOpacity="0.14" />
          {/* Accent arch */}
          <path d="M146 240 V192 A54 54 0 0 1 254 192 V240 H226 V192 A26 26 0 0 0 174 192 V240 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.14" />
          {/* Top beam */}
          <rect x="96" y="138" width="208" height="24" rx="4" fill="#E3C396" stroke="#0F172A" strokeOpacity="0.14" />
          {/* Upper geometric shapes */}
          <rect x="132" y="92" width="44" height="46" rx="4" fill={accent} stroke="#0F172A" strokeOpacity="0.14" />
          <polygon points="130,92 154,56 178,92" fill="#D9B382" stroke="#0F172A" strokeOpacity="0.14" />
          <circle cx="226" cy="115" r="23" fill="#2874F0" fillOpacity="0.88" stroke="#0F172A" strokeOpacity="0.14" />
          <rect x="258" y="98" width="32" height="40" rx="4" fill="#475569" />
        </g>
      )}

      {kind === 'robotics' && (
        <g>
          <ellipse cx="200" cy="246" rx="122" ry="14" fill={`url(#${uid}-shadow)`} />
          {/* Wheels */}
          <circle cx="132" cy="212" r="28" fill="#1E293B" stroke="#475569" strokeWidth="3" />
          <circle cx="132" cy="212" r="10" fill="#CBD5E1" />
          <circle cx="268" cy="212" r="28" fill="#1E293B" stroke="#475569" strokeWidth="3" />
          <circle cx="268" cy="212" r="10" fill="#CBD5E1" />
          {/* Brushed aluminum chassis */}
          <rect x="112" y="164" width="176" height="36" rx="8" fill={accent} stroke="#0F172A" strokeOpacity="0.2" />
          {/* Top controller shell */}
          <rect x="132" y="128" width="136" height="36" rx="7" fill={primary} stroke="#0F172A" strokeOpacity="0.2" />
          <rect x="132" y="128" width="136" height="36" rx="7" fill={`url(#${uid}-sheen)`} />
          {/* Ultrasonic dual-eye sensor head */}
          <rect x="166" y="72" width="68" height="36" rx="8" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
          <rect x="194" y="108" width="12" height="20" fill="#64748B" />
          <circle cx="184" cy="90" r="10" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="216" cy="90" r="10" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="184" cy="90" r="3" fill="#60A5FA" />
          <circle cx="216" cy="90" r="3" fill="#60A5FA" />
          {/* Antenna */}
          <line x1="252" y1="128" x2="252" y2="86" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="252" cy="84" r="4" fill={primary} />
        </g>
      )}

      {kind === 'purifier' && (
        <g>
          <ellipse cx="200" cy="258" rx="78" ry="12" fill={`url(#${uid}-shadow)`} />
          {/* Cylindrical air purifier body */}
          <rect x="142" y="48" width="116" height="202" rx="22" fill={primary} stroke="#0F172A" strokeOpacity="0.16" />
          <rect x="142" y="48" width="116" height="202" rx="22" fill={`url(#${uid}-sheen)`} />
          {/* Top exhaust grill ring */}
          <ellipse cx="200" cy="60" rx="46" ry="8" fill="#1E293B" />
          <circle cx="200" cy="94" r="14" fill="#0F172A" stroke={accent} strokeWidth="2" />
          <circle cx="200" cy="94" r="4" fill="#FFFFFF" />
          {/* 360-degree intake perforation grid */}
          <rect x="152" y="132" width="96" height="104" rx="10" fill="#0F172A" fillOpacity="0.1" />
          {[144, 156, 168, 180, 192, 204, 216, 228].map((y) => (
            <line key={y} x1="162" y1={y} x2="238" y2={y} stroke="#0F172A" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="3 4" />
          ))}
        </g>
      )}

      {kind === 'oven' && (
        <g>
          <ellipse cx="200" cy="248" rx="134" ry="14" fill={`url(#${uid}-shadow)`} />
          {/* Brushed countertop oven shell */}
          <rect x="74" y="74" width="252" height="162" rx="12" fill={primary} stroke="#0F172A" strokeOpacity="0.2" />
          <rect x="74" y="74" width="252" height="162" rx="12" fill={`url(#${uid}-sheen)`} />
          {/* Feet */}
          <rect x="92" y="236" width="20" height="8" rx="2" fill="#1E293B" />
          <rect x="288" y="236" width="20" height="8" rx="2" fill="#1E293B" />
          {/* Tempered glass door */}
          <rect x="88" y="92" width="184" height="128" rx="8" fill="#181E28" stroke="#64748B" strokeWidth="1.5" />
          {/* Interior rack & warm element glow */}
          <line x1="98" y1="166" x2="262" y2="166" stroke="#64748B" strokeWidth="2" />
          <rect x="114" y="102" width="132" height="5" rx="2.5" fill={accent} fillOpacity="0.78" />
          <rect x="98" y="100" width="164" height="11" rx="4" fill="#CBD5E1" />
          {/* Right tactile dial column */}
          <circle cx="298" cy="112" r="11" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.4" />
          <circle cx="298" cy="148" r="11" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.4" />
          <circle cx="298" cy="184" r="11" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.4" />
          <circle cx="298" cy="214" r="3.5" fill={accent} />
        </g>
      )}

      {kind === 'chair' && (
        <g>
          <ellipse cx="200" cy="264" rx="88" ry="12" fill={`url(#${uid}-shadow)`} />
          {/* Pneumatic column & 5-star base */}
          <rect x="193" y="198" width="14" height="44" fill="#334155" />
          <path d="M134 252 L200 236 L266 252" fill="none" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
          <circle cx="134" cy="256" r="7" fill="#0F172A" />
          <circle cx="200" cy="258" r="7" fill="#0F172A" />
          <circle cx="266" cy="256" r="7" fill="#0F172A" />
          {/* Backrest elastomeric mesh frame */}
          <path d="M150 48 Q200 40 250 48 L244 166 H156 Z" fill={primary} stroke="#0F172A" strokeOpacity="0.22" strokeWidth="2" />
          <path d="M158 58 Q200 52 242 58 L237 156 H163 Z" fill="#1E293B" fillOpacity="0.6" />
          {/* Adjustable lumbar bar */}
          <rect x="158" y="122" width="84" height="12" rx="4" fill={accent} fillOpacity="0.65" />
          {/* Armrests */}
          <path d="M138 144 H162 V186 H148 V154 H138 Z" fill="#1E293B" />
          <path d="M262 144 H238 V186 H252 V154 H262 Z" fill="#1E293B" />
          {/* Contoured mesh seat pan */}
          <rect x="144" y="176" width="112" height="22" rx="8" fill={primary} stroke="#0F172A" strokeOpacity="0.22" />
        </g>
      )}

      {kind === 'desk' && (
        <g>
          <ellipse cx="200" cy="246" rx="142" ry="14" fill={`url(#${uid}-shadow)`} />
          {/* Tapered steel legs */}
          <line x1="88" y1="126" x2="74" y2="236" stroke={accent} strokeWidth="9" strokeLinecap="round" />
          <line x1="312" y1="126" x2="326" y2="236" stroke={accent} strokeWidth="9" strokeLinecap="round" />
          <line x1="112" y1="126" x2="104" y2="216" stroke={accent} strokeOpacity="0.7" strokeWidth="7" strokeLinecap="round" />
          <line x1="288" y1="126" x2="296" y2="216" stroke={accent} strokeOpacity="0.7" strokeWidth="7" strokeLinecap="round" />
          {/* Crossbar */}
          <rect x="92" y="132" width="216" height="8" rx="2" fill={accent} />
          {/* Solid oak tabletop */}
          <polygon points="62,118 338,118 320,92 80,92" fill={primary} stroke="#0F172A" strokeOpacity="0.14" />
          <rect x="62" y="116" width="276" height="14" rx="2" fill={primary} stroke="#0F172A" strokeOpacity="0.16" />
          {/* Subtle wood grain lines */}
          <line x1="94" y1="103" x2="220" y2="103" stroke="#0F172A" strokeOpacity="0.12" strokeWidth="1" />
          <line x1="160" y1="109" x2="300" y2="109" stroke="#0F172A" strokeOpacity="0.12" strokeWidth="1" />
        </g>
      )}

      {kind === 'book' && (
        <g>
          <ellipse cx="200" cy="258" rx="92" ry="13" fill={`url(#${uid}-shadow)`} />
          {/* Page edges underneath */}
          <rect x="132" y="54" width="144" height="196" rx="4" fill="#FAF7F0" stroke="#CBD5E1" strokeWidth="1.2" />
          {/* Hardcover front board */}
          <rect x="122" y="46" width="144" height="196" rx="5" fill={primary} stroke="#0F172A" strokeOpacity="0.2" />
          <rect x="122" y="46" width="144" height="196" rx="5" fill={`url(#${uid}-sheen)`} />
          {/* Spine groove */}
          <line x1="136" y1="46" x2="136" y2="242" stroke="#0F172A" strokeOpacity="0.28" strokeWidth="2" />
          {/* Minimal architectural cover composition */}
          <rect x="154" y="76" width="90" height="4" rx="1" fill={accent} fillOpacity="0.9" />
          <rect x="154" y="88" width="66" height="4" rx="1" fill={accent} fillOpacity="0.65" />
          <circle cx="199" cy="152" r="28" fill="none" stroke={accent} strokeOpacity="0.82" strokeWidth="2" />
          <rect x="185" y="138" width="28" height="28" fill={accent} fillOpacity="0.22" />
          <line x1="154" y1="212" x2="220" y2="212" stroke={accent} strokeOpacity="0.6" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

export function ProductVisual({
  title,
  imageUrl,
  vectorKind,
  colorHex = '#334155',
  accentHex = '#2874F0',
  angle = 'studio',
  zoomed = false,
  className = '',
  imgClassName = '',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const uid = useId().replace(/:/g, '');

  const transformClass = zoomed
    ? 'scale-[1.65] object-center'
    : ANGLE_CLASS[angle];

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EBEEF3] ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${transformClass} ${imgClassName}`}
        />
      </div>
    );
  }

  if (vectorKind) {
    return (
      <div className={`relative overflow-hidden bg-[#EBEEF3] ${className}`}>
        <div
          className={`h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${transformClass}`}
          aria-label={title}
        >
          <StudioVectorArtwork
            kind={vectorKind}
            primary={colorHex}
            accent={accentHex}
            uid={uid}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 bg-[#EBEEF3] p-6 text-center text-slate-500 ${className}`}
    >
      <Package className="h-7 w-7 text-slate-400" strokeWidth={1.5} />
      <span className="max-w-[180px] truncate text-xs font-medium text-slate-600">{title}</span>
    </div>
  );
}
