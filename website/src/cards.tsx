import { StrictMode, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MessageSquare, Lightbulb, Clapperboard, Send } from 'lucide-react'
import ReadingMorphCard, { type ReadingMorphCardProps } from '@/components/ui/reading-morph-card'
import DisplayCards from '@/components/ui/display-cards'
import { CardDeal, type DealCard } from '@/components/ui/card-deal'
import DartSendButton from '@/components/ui/dart-send-button'
import './cards.css'

const u = (id: string, alt: string) => ({ src: `https://images.unsplash.com/photo-${id}?w=1200&q=75&auto=format&fit=crop`, alt })
const toContact = () => { location.href = 'contact.html' }

// Copy comes from the old services rows; stats are the service's own deliverables, no invented numbers
const SERVICES: ReadingMorphCardProps[] = [
  {
    title: 'Video Editing', author: 'Service 01',
    synopsis: 'YouTube videos, ads and promos cut for pace, story and retention. We shape the first seconds to hold attention and the rest to keep it.',
    stats: [{ value: 'YouTube', label: 'Long-form' }, { value: 'Ads', label: 'Paid social' }, { value: 'Promos', label: 'Launches' }, { value: 'Cut', label: 'For retention', restOnly: true }],
    scenes: [u('1574717024653-61fd2cf4d44d', 'An editing timeline on a monitor'), u('1478720568477-152d9b164e26', 'A film projector throwing light'), u('1485846234645-a62644f84728', 'A clapperboard held up against the sky')],
  },
  {
    title: 'Motion Design', author: 'Service 02',
    synopsis: 'Animated titles, explainers, logo reveals and kinetic typography that make a message move.',
    stats: [{ value: 'Titles', label: 'Type' }, { value: 'Explainers', label: 'Story' }, { value: 'Logos', label: 'Reveals' }, { value: 'Kinetic', label: 'Typography', restOnly: true }],
    scenes: [u('1550745165-9bc0b252726f', 'Retro computers under neon light'), u('1558655146-9f40138edfeb', 'A stylus drawing on a tablet'), u('1478720568477-152d9b164e26', 'A film projector throwing light')],
  },
  {
    title: 'Short-form', author: 'Service 03',
    synopsis: 'Reels, TikToks and Shorts with hooks, captions and sound built in, made to stop the scroll.',
    stats: [{ value: 'Hooks', label: 'First seconds' }, { value: 'Captions', label: 'Burned in' }, { value: 'Sound', label: 'Mixed in' }, { value: '9:16', label: 'Vertical', restOnly: true }],
    scenes: [u('1492691527719-9d1e07e534b4', 'A filmmaker shooting from a cliff above the clouds'), u('1598488035139-bdbb2231ce04', 'A music studio lit in purple'), u('1574717024653-61fd2cf4d44d', 'An editing timeline on a monitor')],
  },
  {
    title: 'Brand Identity', author: 'Service 04',
    synopsis: 'Logos, covers and visual systems that make you recognisable at a glance, everywhere you show up.',
    stats: [{ value: 'Logos', label: 'Mark' }, { value: 'Covers', label: 'Social' }, { value: 'Systems', label: 'Guidelines' }, { value: 'One look', label: 'Everywhere', restOnly: true }],
    scenes: [u('1611532736597-de2d4265fba3', 'A letter A sketched on a tablet next to a sketchbook'), u('1559028012-481c04fa702d', 'A design layout on a large monitor'), u('1497032628192-86f99bcd76bc', 'A desk with notebook, pens and coffee')],
  },
]

// Process steps 1-4 as the stacked display cards; short lines because the card keeps text on one line
const STACK = ['', 'translate-x-4 translate-y-10 sm:translate-x-12', 'translate-x-8 translate-y-20 sm:translate-x-24', 'translate-x-12 translate-y-30 sm:translate-x-36']
// focus: twins of each hover: so a tap (which focuses the card) lifts it on touch screens
const LIFT = ['hover:-translate-y-10 focus:-translate-y-10', 'hover:-translate-y-1 focus:-translate-y-1', 'hover:translate-y-10 focus:translate-y-10', 'hover:translate-y-20 focus:translate-y-20']
const dim = "before:absolute before:w-[100%] before:outline-1 before:rounded-xl before:outline-border before:h-[100%] before:content-[''] before:bg-blend-overlay before:bg-background/50 grayscale-[100%] hover:before:opacity-0 focus:before:opacity-0 before:transition-opacity before:duration-700 hover:grayscale-0 focus:grayscale-0 before:left-0 before:top-0"
const STEPS: [ReactNode, string, string][] = [
  [<MessageSquare className="size-4 text-white" />, 'Brief', 'Goals, audience, deadline'],
  [<Lightbulb className="size-4 text-white" />, 'Concept', 'A plan before heavy work'],
  [<Clapperboard className="size-4 text-white" />, 'Production', 'Edit, animate, one review'],
  [<Send className="size-4 text-white" />, 'Delivery', 'Every size and format'],
]
const steps = STEPS.map(([icon, title, description], i) => ({
  icon, title, description, date: `Step 0${i + 1}`,
  iconClassName: 'bg-[#C8102E]', titleClassName: 'text-[#F0213F]',
  className: `[grid-area:stack] w-[18rem] sm:w-[22rem] ${STACK[i]} ${LIFT[i]} ${i < 3 ? dim : ''}`,
}))

// One root per container, kept on the element, so a hot reload re-renders instead of creating a second root
const mount = (id: string, node: ReactNode) => {
  const el = document.getElementById(id) as (HTMLElement & { _root?: Root }) | null
  if (!el) return
  el._root ??= createRoot(el)
  el._root.render(<StrictMode>{node}</StrictMode>)
}
mount('service-cards', <div className='morph-grid'>{SERVICES.map((s) => (
  <ReadingMorphCard key={s.title} {...s} width='100%' height='520px' fontHref={null} resumeLabel='Enquire' onResume={toContact} />
))}</div>)
mount('process-cards', <div className='pb-52 pt-6 pr-12 sm:pr-36'><DisplayCards cards={steps} /></div>)

// Home: the four services dealt onto the page; dark cards that fill with Sentinel red in flight
const DEAL: DealCard[] = SERVICES.map((s) => ({
  label: `${s.title}: ${s.synopsis}`,
  content: (
    <div className='h-full w-full bg-[var(--deal-bg,#171717)] text-[var(--deal-ink,#fff)] [container-type:size]'>
      <div className='flex h-full flex-col justify-between p-[6cqw]'>
        <span className='text-[3.4cqw] font-bold tracking-[.2em] text-[var(--deal-mute,#F0213F)] uppercase'>{s.author}</span>
        <div>
          <span className='block font-["Chakra_Petch"] text-[8.5cqw] leading-none font-bold uppercase'>{s.title}</span>
          <span className='mt-[3cqw] block max-w-[70%] text-[3.6cqw] leading-[1.35] text-[var(--deal-mute,#A8A8A8)]'>{(s.synopsis ?? '').split('. ')[0].replace(/\.$/, '')}.</span>
        </div>
      </div>
    </div>
  ),
}))
mount('deal', (
  <CardDeal cards={DEAL} tint='#C8102E' tintInk='#ffffff' length={3.2}>
    <div className='absolute inset-0 bg-[#0E0E0E]' />
    <div className='absolute inset-x-[-20%] bottom-0 h-[110svh]' style={{ opacity: 'calc(0.1 + var(--form) * 0.6)', translate: '0 calc((1 - var(--form)) * 18svh)' }}>
      <div className='absolute inset-0 bg-[radial-gradient(55%_62%_at_50%_100%,#F0213F_0%,#C8102E_22%,#5a0814_50%,transparent_80%)]' />
    </div>
    <div className='pointer-events-none absolute inset-0 flex items-center justify-center px-5 text-center'>
      <h2 className='font-["Chakra_Petch"] text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] font-bold uppercase'
        style={{ opacity: 'clamp(0, 1 - (var(--p) - 0.01) * 11, 1)', translate: '0 calc(clamp(0, var(--p) - 0.01, 0.1) * -60svh)', filter: 'blur(calc(clamp(0, var(--p) - 0.01, 0.1) * 60px))' }}>
        <span className='block'>Four things.</span>
        <span className='block text-[#F0213F]'>Done properly.</span>
      </h2>
    </div>
  </CardDeal>
))

// Contact: the paper-plane button replaces the plain mailto link (which stays as the no-JS fallback);
// the mail app opens once the plane has flown, so the animation is seen first
const mail = document.getElementById('send')?.dataset.mail
if (mail) mount('send', (
  <DartSendButton label='Email us' ariaLabel='Email us' sentLabel='Opening' holdMs={1200}
    onSend={() => setTimeout(() => { location.href = `mailto:${mail}` }, 1300)} />
))
