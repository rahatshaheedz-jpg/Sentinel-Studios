import { StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import Elias from '@/components/ui/elias-author-hero'
import type { EliasProps } from '@/components/ui/elias-author-hero'
import shield from '../assets/icon.svg'
import './index.css'

// The four services as the book carousel; copy taken from the services page, nothing invented
const BOOKS: NonNullable< EliasProps['books'] > = [
  {
    label: 'Video Editing',
    title: 'Video Editing',
    coverLines: ['Video', 'editing'],
    topics: ['YouTube', 'Ads', 'Promos'],
    art: 'sunrise',
    colors: { cover: '#f8dccb', type: '#171412', spine: '#C8102E' },
    chapter: 'Service 01',
    chapterTitle: 'Cut for pace',
    text: 'YouTube videos, ads and promos cut for pace, story and retention.'
  },
  {
    label: 'Motion Design',
    title: 'Motion Design',
    coverLines: ['Motion', 'design'],
    topics: ['Titles', 'Explainers', 'Logos'],
    art: 'lamp',
    colors: { cover: '#d3e3d2', type: '#171412', spine: '#C8102E' },
    chapter: 'Service 02',
    chapterTitle: 'Make it move',
    text: 'Animated titles, explainers, logo reveals and kinetic typography.'
  },
  {
    label: 'Short-form Content',
    title: 'Short-form Content',
    coverLines: ['Short', 'form'],
    topics: ['Reels', 'TikTok', 'Shorts'],
    art: 'path',
    colors: { cover: '#e2daf0', type: '#171412', spine: '#C8102E' },
    chapter: 'Service 03',
    chapterTitle: 'Stop the scroll',
    text: 'Reels, TikToks and Shorts with hooks, captions and sound built in.'
  },
  {
    label: 'Brand Identity',
    title: 'Brand Identity',
    coverLines: ['Brand', 'identity'],
    topics: ['Logos', 'Covers', 'Systems'],
    art: 'days',
    colors: { cover: '#d3e6f1', type: '#171412', spine: '#C8102E' },
    chapter: 'Service 04',
    chapterTitle: 'Known at a glance',
    text: 'Logos, covers and visual systems that make you recognisable at a glance.'
  }
]

// kept on the element so a hot reload re-renders instead of creating a second root
const host = document.getElementById('root')! as HTMLElement & { _root?: Root }
host._root ??= createRoot(host)
host._root.render(
  <StrictMode>
    <Elias
      brand={{ name: 'Sentinel', href: '/' }}
      navLinks={{
        left: [
          { label: 'Services', href: '/services.html' },
          { label: 'Work', href: '/work.html' }
        ],
        right: [
          { label: 'Process', href: '/process.html' },
          { label: 'About', href: '/about.html', active: true }
        ]
      }}
      navCta={{ label: 'Start a project', href: '/contact.html' }}
      navStatus={{ label: 'Creative', detail: 'Studio' }}
      // The logo's own split: SEN in red, TINEL in white (the hero joins the two lines without a space: one word)
      name={{ first: 'Sen', last: 'tinel' }}
      intro={{
        roles: ['Video', 'Motion', 'Content'],
        headline: ['We keep watch', 'over your brand.'],
        description:
          'Sentinel Studios edits video, designs motion and makes short-form content that stops the scroll and keeps people watching.'
      }}
      // shortcut: the shield logo stands in for a cut-out portrait, swap for a real team photo (transparent PNG) when there is one
      portrait={{ src: shield, width: 760, height: 920, alt: 'The Sentinel Studios shield' }}
      books={BOOKS}
      bookCard={{ href: '/services.html', open: 'Open', close: 'Close and show the next service', folio: 'Sentinel Studios' }}
      letter={{
        eyebrow: 'A note to our clients',
        greeting: 'Dear client,',
        stamp: 'Seal & send',
        postmark: 'Sentinel',
        seal: 'S',
        sealing: 'Sealed and sent',
        messages: [
          'We will start with a short call about your goals, audience and deadline.',
          'We will send a plan or storyboard before any heavy work starts.',
          'We will build a review round into every project.',
          'We will deliver final files in every size and format you need.'
        ],
        counter: 'Note'
      }}
      // Placeholder: set the real page links
      socialLinks={[
        { label: 'Facebook', href: '#' },
        { label: 'YouTube', href: '#' },
        { label: 'Instagram', href: '#' }
      ]}
    />
  </StrictMode>
)
