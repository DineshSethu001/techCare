import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import HeroIllustration from './HeroIllustration';

const TICKS = ['Quote before any work', 'Live request tracking', 'Service warranty'];

function SampleStatusCard() {
  return (
    <div className="w-[260px] rounded-2xl border border-line bg-white p-4 text-ink shadow-lift sm:w-[290px]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-soft">
          Example request
        </p>
        <Badge tone="indigo" dot>
          In progress
        </Badge>
      </div>
      <p className="mt-2 font-display text-lg font-bold tracking-tight">TC-250612-A7KD</p>
      <p className="text-sm text-muted">Laptop repair · Display issue</p>
      <ProgressBar current={5} className="mt-3" label="Example progress: step 6 of 8" />
      <p className="mt-2 text-xs text-muted-soft">Step 6 of 8 · Service in progress</p>
    </div>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const fade = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section
      className="on-navy relative overflow-hidden bg-navy text-onnavy"
      aria-labelledby="hero-title"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#6EA0FF_1px,transparent_1px),linear-gradient(90deg,#6EA0FF_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)]"
        aria-hidden="true"
      />
      <div className="container-page relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <div>
          <motion.p {...fade(0)}>
            <span className="inline-flex items-center gap-2 rounded-full border border-navy-line bg-navy-card px-3.5 py-1.5 text-sm font-medium text-onnavy">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
              On-site and remote IT support
            </span>
          </motion.p>
          <motion.h1
            id="hero-title"
            {...fade(0.05)}
            className="mt-5 text-[34px] font-bold leading-[1.1] text-white xs:text-[40px] sm:text-5xl lg:text-[56px]"
          >
            Your Technology, <span className="text-[#6EA0FF]">Our Responsibility.</span>
          </motion.h1>
          <motion.p
            {...fade(0.1)}
            className="mt-5 max-w-xl text-base leading-relaxed text-onnavy-muted sm:text-lg"
          >
            PC assembly, computer repair, networking, CCTV installation and IT support. Book in two
            minutes, approve the price before we start, and follow every step online.
          </motion.p>
          <motion.div {...fade(0.15)} className="mt-8 flex flex-col gap-3 xs:flex-row">
            <Button to="/request" size="lg">
              Get service <ArrowRight size={18} aria-hidden="true" />
            </Button>
            <Button to="/services" size="lg" variant="navy">
              Explore services
            </Button>
          </motion.div>
          <motion.ul
            {...fade(0.2)}
            className="mt-8 flex flex-col gap-3 text-[15px] sm:flex-row sm:flex-wrap sm:gap-x-6"
          >
            {TICKS.map((t) => (
              <li key={t} className="flex items-center gap-2 text-onnavy">
                <CheckCircle2 size={18} className="shrink-0 text-[#6EA0FF]" aria-hidden="true" />
                {t}
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          {...(reduce
            ? {}
            : {
                initial: { opacity: 0, scale: 0.97 },
                animate: { opacity: 1, scale: 1 },
                transition: { duration: 0.6, delay: 0.1 },
              })}
          className="relative mx-auto w-full max-w-[560px]"
        >
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 bg-hero-glow"
            aria-hidden="true"
          />
          <HeroIllustration className="relative w-full" />
          <motion.div
            className="relative mt-2 flex justify-center sm:absolute sm:-bottom-16 sm:left-[30%] sm:mt-0 sm:block lg:-bottom-12"
            {...(reduce
              ? {}
              : {
                  animate: { y: [0, -6, 0] },
                  transition: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
                })}
          >
            <SampleStatusCard />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
