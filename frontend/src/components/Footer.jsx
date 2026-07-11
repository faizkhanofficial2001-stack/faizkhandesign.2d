import { Instagram, Linkedin, Dribbble, MessageCircle, Mail, ArrowUpRight } from "lucide-react";

export default function Footer({ settings }) {
  const s = settings || {};
  const wa = (s.whatsapp || "").replace(/[^0-9+]/g, "");
  return (
    <footer className="bg-ink text-mist px-6 md:px-10 pt-20 md:pt-32 pb-10 border-t border-line/60" data-testid="site-footer">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-12 gap-10">
          <div className="md:col-span-7">
            <div className="text-xs uppercase tracking-[0.28em] text-flame">Let's connect</div>
            <h3 className="mt-4 font-display font-semibold text-6xl md:text-8xl leading-[0.9] tracking-tighter text-mist">
              Have an idea? <br/>
              <span className="text-mute">Let's build it.</span>
            </h3>
            <p className="mt-6 text-mute max-w-md">
              {s.hero_intro || "Available for freelance briefs and full-time roles worldwide."}
            </p>
            <a
              href="#contact"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-flame text-white px-6 py-3 font-medium hover:bg-flame2 transition"
            >
              Start a project <ArrowUpRight size={16}/>
            </a>
          </div>
          <div className="md:col-span-3 md:col-start-9 space-y-6 text-sm">
            <div>
              <div className="text-xs uppercase tracking-[0.28em] text-mute">Direct</div>
              <a href={`mailto:${s.email || ""}`} data-testid="footer-email" className="mt-3 flex items-center gap-2 text-mist hover:text-flame"><Mail size={14}/> {s.email}</a>
              {wa && <a href={`https://wa.me/${wa.replace('+','')}`} target="_blank" rel="noreferrer" data-testid="footer-whatsapp" className="mt-2 flex items-center gap-2 text-mist hover:text-flame"><MessageCircle size={14}/> WhatsApp</a>}
              <div className="mt-2 text-mute">{s.location}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.28em] text-mute">Social</div>
              <div className="mt-3 flex gap-4 text-mist">
                {s.social_instagram && <a href={s.social_instagram} target="_blank" rel="noreferrer" data-testid="footer-instagram" className="hover:text-flame"><Instagram size={18}/></a>}
                {s.social_linkedin && <a href={s.social_linkedin} target="_blank" rel="noreferrer" data-testid="footer-linkedin" className="hover:text-flame"><Linkedin size={18}/></a>}
                {s.social_dribbble && <a href={s.social_dribbble} target="_blank" rel="noreferrer" data-testid="footer-dribbble" className="hover:text-flame"><Dribbble size={18}/></a>}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-6 border-t border-line/60 flex flex-col md:flex-row justify-between gap-3 text-xs text-mute">
          <div>© {new Date().getFullYear()} {s.name || "Studio"}. All rights reserved.</div>
          <div>Handcrafted portfolio · v3</div>
        </div>
      </div>
    </footer>
  );
}
