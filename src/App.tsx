import { useEffect, useRef, useState } from 'react'
import {
  Github,
  Linkedin,
  X,
  Menu,
  Plus,
  MapPin,
  Mouse,
  Layers,
  Code2,
  Pause,
  Play,
  ArrowUpRight,
} from 'lucide-react'
import '@fontsource/anton/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource-variable/dm-sans/wght.css'
import {
  experience,
  toolkit,
  capabilities,
  github,
  linkedin,
  metrics,
  work,
  type Project,
} from './content'
import { Agents } from './Agents'
import './style.css'

const links = ['Home', 'Work', 'Skills', 'About', 'Experience', 'Contact']
function Header() {
  const [current, setCurrent] = useState('Home')
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const sections = links.map(
      (label) => document.getElementById(label.toLowerCase())!,
    )
    function track() {
      const index = sections.reduce(
        (last, el, i) =>
          el.getBoundingClientRect().top < innerHeight * 0.35 ? i : last,
        0,
      )
      setCurrent(
        scrollY + innerHeight >= document.documentElement.scrollHeight - 3
          ? 'Contact'
          : links[index],
      )
      setScrolled(scrollY > 24)
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
    }
  }, [])
  return (
    <header
      className={scrolled || menu ? 'solid' : ''}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setMenu(false)
          button.current?.focus()
        }
      }}
    >
      <div className="wrap header-inner">
        <a
          className="brand"
          aria-label="Senura Waidyarathna home"
          href="#home"
          onClick={() => setMenu(false)}
        >
          <img width="65" height="31" src="/sw.svg" alt="SW" />
        </a>
        <button
          className="hamburger"
          ref={button}
          aria-label={menu ? 'Close menu' : 'Open menu'}
          aria-expanded={menu}
          aria-controls="navigation"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav id="navigation" className={menu ? 'open' : ''}>
          {links.map((label) => (
            <a
              key={label}
              href={'#' + label.toLowerCase()}
              aria-current={current === label ? 'location' : undefined}
              onClick={() => setMenu(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a className="talk" href="#contact" onClick={() => setMenu(false)}>
          <i /> Let’s talk
        </a>
      </div>
      {menu && <div className="scrim" onClick={() => setMenu(false)} />}
    </header>
  )
}
function Social() {
  return (
    <div className="social">
      <a
        href={github}
        aria-label="GitHub profile"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Github size={21} />
      </a>
      <a
        href={linkedin}
        aria-label="LinkedIn profile"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Linkedin size={21} />
      </a>
    </div>
  )
}

function Hero() {
  return (
    <section id="home" aria-label="Introduction">
      <div className="stage wrap">
        <div className="headline" aria-hidden="true">
          <svg viewBox="0 0 1000 90" preserveAspectRatio="none">
            <defs>
              <linearGradient id="ember" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#ff743f" />
                <stop offset=".38" stopColor="#fa5420" />
                <stop offset=".68" stopColor="#b3300d" />
                <stop offset="1" stopColor="#210e08" />
              </linearGradient>
              <linearGradient id="shine" x1="0" y1="0.6" x2="1" y2="1">
                <stop offset="0.33" stopColor="#ffffda" stopOpacity="0" />
                <stop offset="0.5" stopColor="#ffffda" stopOpacity=".6" />
                <stop offset="0.68" stopColor="#ffffda" stopOpacity="0" />
              </linearGradient>
            </defs>
            <text
              fill="url(#ember)"
              x="-4"
              y="87"
              fontSize="100"
              textLength="1008"
              lengthAdjust="spacingAndGlyphs"
            >
              PORTFOLIO
            </text>
            <text
              className="shine"
              fill="url(#shine)"
              x="-4"
              y="87"
              fontSize="100"
              textLength="1008"
              lengthAdjust="spacingAndGlyphs"
            >
              PORTFOLIO
            </text>
          </svg>
        </div>
        <div className="portrait" data-build>
          <img
            fetchPriority="high"
            width="1254"
            height="1254"
            src="/senura-portrait.webp"
            alt="Senura Waidyarathna in a dark blazer"
          />
        </div>
        <div className="intro">
          <div className="greeting" data-build>
            Hello, I’m
          </div>
          <h1 data-build>
            Senura
            <br />
            Waidyarathna<span>.</span>
          </h1>
          <p>
            <span data-build>Software Developer</span>
            <span data-build>
              &amp; Co-founder at <strong>ORAYEN</strong>
            </span>
          </p>
          <a className="primary" href="#work" data-build>
            <Layers size={18} />
            <span>View work</span>
          </a>
        </div>
        <div className="metrics">
          {metrics.map(([n, label, href]) => (
            <a key={label} href={href} aria-label={`${n} ${label}`} data-build>
              <b aria-hidden="true">{String(n).padStart(2, '0')}</b>
              <span>{label}</span>
            </a>
          ))}
        </div>
        <div className="base">
          <span className="location" data-build>
            <MapPin size={16} /> Kandy, Sri Lanka
          </span>
          <a href="#work" className="explore" data-build>
            Scroll to explore <Mouse size={20} />
          </a>
        </div>
      </div>
    </section>
  )
}
function Cover({ project }: { project: Project }) {
  return (
    <span aria-hidden="true" className={'cover cover-' + work.indexOf(project)}>
      <span />
    </span>
  )
}
function Details({
  project: p,
  close,
}: {
  project: Project
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    const opener = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      aria-labelledby="project-name"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <article>
        <button className="close" onClick={close} aria-label="Close project">
          <X />
        </button>
        <Cover project={p} />
        <div className="details">
          <small>{p.credit}</small>
          <h2 id="project-name">{p.name}</h2>
          <p>{p.stack}</p>
          <h3>{p.question}</h3>
          <p>{p.decision}</p>
          <h3>
            {p.tests
              ? 'Test scenario'
              : p === work[2]
                ? 'What I would test'
                : 'Release checks'}
          </h3>
          <p>{p.check}</p>
          <div className="actions">
            {p.links.map(([label, url]) => (
              <a
                key={url}
                className="primary"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </article>
    </dialog>
  )
}

function Work() {
  const [project, setProject] = useState<Project>()
  return (
    <section className="wrap section" id="work">
      <div className="section-head">
        <h2 data-build>
          Selected <em>work.</em>
        </h2>
        <a
          className="external"
          data-build
          href={github}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github size={19} /> <span>View GitHub</span>
        </a>
      </div>
      <div className="projects">
        {work.map((p, i) => (
          <button
            className="project"
            key={p.name}
            id={i === 2 ? 'cases' : undefined}
            onClick={() => setProject(p)}
            aria-haspopup="dialog"
          >
            <span className="art" data-build>
              <Cover project={p} />
            </span>
            <span className="info" data-build>
              <small>{p.credit}</small>
              <span className="project-name">
                {p.name}
                <Plus aria-hidden="true" />
              </span>
              <span className="summary">{p.summary}</span>
            </span>
          </button>
        ))}
      </div>
      {project && (
        <Details project={project} close={() => setProject(undefined)} />
      )}
      <div id="engineering">
        <div data-build>
          <small>Engineering</small>
          <h3>What I test</h3>
        </div>
        <div>
          {work
            .filter((p) => p.tests)
            .map((p) => (
              <a
                data-build
                key={p.name}
                href={p.testUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Code2 /> <strong>{p.name}</strong> <span>{p.tests} tests</span>
              </a>
            ))}
        </div>
      </div>
    </section>
  )
}
function Skills() {
  const [paused, setPaused] = useState(false)
  return (
    <section className="section wrap" id="skills" aria-label="Skills and tools">
      <div className="tools-head">
        <small data-build>Languages &amp; tools</small>
        <button
          type="button"
          aria-controls="tool-strip"
          aria-label={
            paused ? 'Play technology strip' : 'Pause technology strip'
          }
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}{' '}
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
      <div id="tool-strip" data-build className={paused ? 'paused' : ''}>
        <div className="tool-track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1}>
              {toolkit.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <div className="practice">
        <div className="practice-title">
          <small data-build>My work at ORAYEN</small>
          <h2 data-build>
            What I<br />
            <em>build.</em>
          </h2>
        </div>
        <ol>
          {capabilities.map(({ title, detail, tools }, i) => (
            <li key={title}>
              <div data-build className="cap-heading">
                <small>0{i + 1}</small>
                <h3>{title}</h3>
              </div>
              <p data-build>{detail}</p>
              <small data-build>{tools}</small>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
function About() {
  return (
    <section className="section" id="about">
      <div className="wrap about-grid">
        <div className="casual" data-build>
          <img
            src="/about.webp"
            alt="Senura in a checked shirt"
            loading="lazy"
            width="720"
            height="1280"
          />
        </div>
        <div>
          <h2 data-build>
            About <em>me.</em>
          </h2>
          <p data-build>
            I’m Senura, a Computer Science undergraduate in Kandy, Sri Lanka. I
            co-founded ORAYEN to build websites for local businesses.
          </p>
          <p data-build>
            I like following one action through a whole application. When a
            shopper changes a quantity, what happens to the total, the saved
            cart and the next page they open?
          </p>
          <p data-build>
            I use C++ and Java for coursework and Python to explore algorithms.
            I’m looking for a software engineering internship where I can work
            on features that span the interface, API and database.
          </p>
        </div>
      </div>
    </section>
  )
}
function Experience() {
  return (
    <section className="wrap section" id="experience">
      <h2 data-build>
        Experience <em>&amp; education.</em>
      </h2>
      {experience.map(([name, org, info]) => (
        <details data-build key={name}>
          <summary>
            <span>{name}</span>
            <small>{org}</small>
            <Plus />
          </summary>
          <p>{info}</p>
        </details>
      ))}
    </section>
  )
}
function Contact() {
  return (
    <section id="contact" className="section">
      <div className="wrap">
        <div className="contact-inner">
          <small data-build>Open to software engineering internships</small>
          <h2 data-build>
            Let’s <em>talk.</em>
          </h2>
          <p data-build>
            Have a project in mind or a role on your team? Tell me what you’re
            building.
          </p>
          <a
            data-build
            className="primary"
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Linkedin size={18} />
            <span>Message on LinkedIn</span>
          </a>
          <a
            className="rally"
            href="#home"
            aria-label="Return to the introduction"
          >
            <ArrowUpRight size={21} />
          </a>
        </div>
        <footer>
          <span>© 2026 Senura Waidyarathna</span>
          <Social />
          <a href="#home">Back to top</a>
        </footer>
      </div>
    </section>
  )
}
export default function App() {
  // A fragment can arrive before React has mounted its target.
  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1))
    if (target && scrollY < 24) target.scrollIntoView({ behavior: 'instant' })
  }, [])
  return (
    <>
      <a href="#work" className="skip">
        Skip to projects
      </a>
      <Header />
      <main>
        <Hero />
        <Work />
        <Skills />
        <About />
        <Experience />
        <Contact />
      </main>
      <Agents />
    </>
  )
}
