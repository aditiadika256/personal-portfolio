import React from "react";
import { Mail, Phone, MapPin, FileDown, MessageCircle } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "../icons/SocialIcons";
import { CopyActionButton, EditorialSpread } from "./EditorialSpread";
import type { Profile } from "../../types/portfolio";

interface FooterSectionProps {
  profile: Profile;
  skipAnimation?: boolean;
}

function toWhatsappUrl(rawPhone?: string): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return null;
  const intl = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}`;
}

export const FooterSection: React.FC<FooterSectionProps> = ({
  profile,
  skipAnimation = false,
}) => {
  const whatsappUrl = toWhatsappUrl(profile.phone);

  return (
    <EditorialSpread
      spreadKey="contact-content"
      badge="Contact · Let's Connect"
      meta={profile.location}
      tone="dark"
      badgeClass="bg-rose-500/15 text-rose-300 border-rose-400/35"
      skipAnimation={skipAnimation}
    >
      <h2 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-bold text-white tracking-[-0.03em] leading-none">
        Say Hello
      </h2>

      {profile.availabilityStatus && (
        <h3 className="font-sans text-lg sm:text-xl font-medium text-rose-300 leading-snug">
          {profile.availabilityStatus}
        </h3>
      )}

      <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-normal max-w-[54ch]">
        Always happy to chat about Data Science, Computer Vision, or building thoughtful products together.
      </p>

      <div className="flex flex-col gap-2 pt-1 text-xs font-mono">
        {profile.email && (
          <a
            href={`mailto:${profile.email}`}
            className="flex items-center gap-3 text-slate-200 hover:text-rose-300 transition-colors w-fit"
          >
            <Mail size={14} className="text-rose-400 shrink-0" />
            <span>{profile.email}</span>
          </a>
        )}
        {profile.phone && (
          <a
            href={whatsappUrl || `tel:${profile.phone}`}
            target={whatsappUrl ? "_blank" : undefined}
            rel={whatsappUrl ? "noopener noreferrer" : undefined}
            className="flex items-center gap-3 text-slate-200 hover:text-emerald-300 transition-colors w-fit"
          >
            <Phone size={14} className="text-rose-400 shrink-0" />
            <span>{profile.phone}</span>
          </a>
        )}
        {profile.location && (
          <div className="flex items-center gap-3 text-slate-200">
            <MapPin size={14} className="text-rose-400 shrink-0" />
            <span>{profile.location}</span>
          </div>
        )}
      </div>

      <div className="pt-3 flex flex-wrap items-center gap-3">
        {profile.email && (
          <CopyActionButton value={profile.email} label="Copy Email" tone="dark" />
        )}
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-bold transition-colors"
          >
            <MessageCircle size={14} />
            <span>WhatsApp</span>
          </a>
        )}
        {profile.githubUrl && (
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white hover:text-slate-950 transition-colors"
            aria-label="GitHub Profile"
          >
            <GithubIcon size={16} />
          </a>
        )}
        {profile.linkedinUrl && (
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white hover:text-slate-950 transition-colors"
            aria-label="LinkedIn Profile"
          >
            <LinkedinIcon size={16} />
          </a>
        )}
        {profile.pdfResumeUrl && (
          <a
            href={profile.pdfResumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-600 text-white font-mono text-xs font-bold hover:bg-rose-500 transition-colors"
          >
            <FileDown size={14} />
            <span>Download CV</span>
          </a>
        )}
      </div>
    </EditorialSpread>
  );
};
