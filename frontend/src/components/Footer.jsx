import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "@/components/Logo";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1];
const MAPS_URL =
  "https://google.com";

export default function Footer() {
  const reduce = useReducedMotion();
  const fade = (delay) => ({
    initial: reduce ? { opacity: 1 } : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.6, delay, ease: EASE },
  });

  return (
    <footer id="visit" className="scroll-mt-24 border-t border-brand-yellow/20 bg-brand-deep" data-testid="footer">
      <div className="mx-auto max-w-[1440px] px-5 pt-10 md:px-10 md:pt-12">
        <motion.div {...fade(0)} data-testid="footer-cta" className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-black uppercase leading-tight tracking-tight text-white">
            Device down?{" "}
            <span className="text-brand-yellow">Let&apos;s fix it.</span>
          </h2>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/#quote" data-testid="footer-quote-button" className="btn-primary group text-xs py-2.5 px-4">
              Get a free quote
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/book" data-testid="footer-book-button" className="btn-ghost text-xs py-2.5 px-4">
              Book an appointment
            </Link>
            <Link to="/sell" data-testid="footer-sell-button" className="btn-ghost text-xs py-2.5 px-4">
              Sell your phone
            </Link>
            <Link to="/pay" data-testid="footer-pay-button" className="btn-ghost text-xs py-2.5 px-4">
              Make a payment
            </Link>
          </div>
        </motion.div>

        <motion.div {...fade(0.1)} className="mt-10 grid grid-cols-1 gap-8 border-t border-white/10 py-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/50">
              San Diego&apos;s fast lane for phone, tablet, computer and console repair — done right,
              done today.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
              <Link to="/reviews" data-testid="footer-reviews-link" className="text-xs text-white/55 transition-colors hover:text-brand-yellow">Customer reviews</Link>
              <Link to="/social" data-testid="footer-social-link" className="text-xs text-white/55 transition-colors hover:text-brand-yellow">Social media</Link>
              <Link to="/visit#why" data-testid="footer-why-link" className="text-xs text-white/55 transition-colors hover:text-brand-yellow">Why us</Link>
              <Link to="/visit#faq" data-testid="footer-faq-link" className="text-xs text-white/55 transition-colors hover:text-brand-yellow">FAQ</Link>
            </div>
          </div>
          <div data-testid="footer-visit">
            <h3 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-yellow">Visit</h3>
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="footer-address-link"
              className="mt-3 block text-xs leading-relaxed text-white/65 transition-colors hover:text-brand-yellow"
            >
              3689 University Ave, San Diego, CA 92104
              <span className="mt-1 block text-[11px] text-white/45">Get directions →</span>
            </a>
          </div>
          <div data-testid="footer-hours">
            <h3 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-yellow">Hours</h3>
            <p className="mt-3 text-xs leading-relaxed text-white/65">
              Mon – Fri: 8:00 AM – 5:00 PM
              <br />
              Saturday: 9:00 AM – 3:00 PM
              <br />
              Sunday: Closed
            </p>
          </div>
          <div data-testid="footer-contact">
            <h3 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-yellow">Contact</h3>
            <a
              href="tel:6196211111"
              data-testid="footer-call-link"
              className="mt-3 block font-mono text-xs text-white/65 transition-colors hover:text-brand-yellow"
            >
              (619) 621-1111
            </a>
            <a
              href="mailto:primephoneparts619@gmail.com"
              data-testid="footer-email-link"
              className="mt-2 block break-all font-mono text-xs text-white/65 transition-colors hover:text-brand-yellow"
            >
              primephoneparts619@gmail.com
            </a>
            <p className="mt-2 text-[11px] text-white/45">Closed Sundays. Walk-ins welcome.</p>
          </div>
        </motion.div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-4 font-mono text-[10px] uppercase tracking-[0.15em] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <span data-testid="footer-copyright">© {new Date().getFullYear()} iFast Repair+ • San Diego, CA</span>
          <span>3689 University Ave, San Diego, CA 92104</span>
        </div>
      </div>
    </footer>
  );
}
