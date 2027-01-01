import Music from './Music';
import Architecture from './Architecture';
import { useState, useLayoutEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiFolder, FiMessageCircle, FiMenu, FiX, FiArrowUpRight } from 'react-icons/fi';
import portrait from '../assets/devyemi.png';
import projects from '../data/projects';
import AiChat from './AiChat';
import WorkExperienceTimeline from './WorkExperienceTimeline';
import Contact from './Files/Contact';
import { Brand, Face } from './Home';
import { Terminal, Stack, Services } from './Workspace';

const humanNav = {
  about: 'About',
  projects: 'Projects',
  experience: 'Experience',
  music: 'Music',
  contact: 'Contact',
};
const techNav = {
  about: 'whoami.md',
  stack: 'stack.ts',
  projects: 'projects',
  services: 'services.json',
  contact: 'contact.sh',
};

function Navigation({ tech }) {
  const [open, toggle] = useState(false);
  const [solid, setSolid] = useState(false);
  const { hash } = useLocation();
  useLayoutEffect(() => {
    const update = () => setSolid(window.scrollY > 60);
    update();
    window.addEventListener('scroll', update);
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <header className={'mast' + (solid || open ? ' solid' : '')}>
      <Brand />
      <nav className={open ? 'expanded' : ''}>
        {Object.entries(tech ? techNav : humanNav).map(([id, label]) => (
          <a
            key={id}
            href={'#' + id}
            aria-current={(hash || '#about') === '#' + id ? 'location' : undefined}
            onClick={() => toggle(false)}
          >
            {label}
          </a>
        ))}
        <Link to={tech ? '/human' : '/techie'}>Switch to {tech ? 'Human' : 'Techie'}</Link>
      </nav>
      <a className="book" href="#contact" onClick={() => toggle(false)}>
        Hire me
      </a>
      <button className="menu" aria-label="Menu" aria-expanded={open} onClick={() => toggle(!open)}>
        {open ? <FiX /> : <FiMenu />}
      </button>
    </header>
  );
}

function Lens() {
  function move({ currentTarget, clientX, clientY }) {
    const rect = currentTarget.getBoundingClientRect();
    currentTarget.style.setProperty('--x', clientX - rect.left + 'px');
    currentTarget.style.setProperty('--y', clientY - rect.top + 'px');
  }
  return (
    <div className="lens" onPointerMove={move} onPointerDown={move}>
      <Face machine />
      <Face />
    </div>
  );
}

function Introduction({ tech }) {
  return (
    <section className="opening" id="about">
      <div className="pitch">
        {tech ? (
          <h1 className="display">
            I build APIs,
            <br />
            apps and AI.
          </h1>
        ) : (
          <h1 className="display">
            <em>Yemi</em>
            <br />
            Ogunrinde.
          </h1>
        )}
        <p>
          {tech
            ? 'I build full-stack products with TypeScript and Python, from the first API to deployment on AWS, Azure or GCP.'
            : 'I’m a Senior software & AI engineer based in Lisbon. I turn complex problems into software people can use.'}
        </p>
        <div className="actions">
          <a href="#contact" className="pill primary">
            <span>
              <FiMessageCircle />
            </span>
            Let’s talk
          </a>
          <a href="#projects" className="pill">
            <span>
              <FiFolder />
            </span>
            {tech ? 'Open my projects' : 'See what I build'}
          </a>
        </div>
        {!tech && (
          <dl>
            <div>
              <dt>Senior AI Engineer</dt>
              <dd>Neotalent Conclusion</dd>
            </div>
            <div>
              <dt>Lisbon, Portugal</dt>
              <dd>Remote-friendly</dd>
            </div>
          </dl>
        )}
      </div>
      {tech ? <Lens /> : <img className="portrait" src={portrait} alt="Yemi Ogunrinde" />}
      <Link className="switch" to={tech ? '/human' : '/techie'}>
        <Face machine={!tech} />
        <span>Switch to {tech ? 'Human' : 'Techie'}</span>
      </Link>
    </section>
  );
}

function Projects() {
  const [selected, select] = useState(projects[0]);
  return (
    <section className="chapter" id="projects">
      <h2 className="display">
        Selected <em>projects.</em>
      </h2>
      <div className="showcase">
        <div>
          {projects.map((project, i) => (
            <button
              key={project.name}
              aria-pressed={selected === project}
              onClick={() => select(project)}
            >
              <small>0{i + 1}</small>
              {project.name}
            </button>
          ))}
        </div>
        <article aria-live="polite">
          {selected.image ? (
            <img src={selected.image} alt={selected.name} />
          ) : (
            <h3 className="display">{selected.name}</h3>
          )}
          <small>{selected.category}</small>
          <p>{selected.description}</p>
          <a className="pill primary" href={selected.url} target="_blank" rel="noreferrer">
            <span>
              <FiArrowUpRight />
            </span>
            View project
          </a>
        </article>
      </div>
    </section>
  );
}

export default function Portfolio({ tech = false }) {
  const { hash } = useLocation();
  useLayoutEffect(() => {
    const target = document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);
  return (
    <main className={'folio portfolio ' + (tech ? 'workspace' : 'personal')}>
      <Navigation tech={tech} />
      <Introduction tech={tech} />
      {tech ? (
        <Stack />
      ) : (
        <section className="chapter bio">
          <h2 className="display">
            Engineer.
            <br />
            <em>Builder.</em>
          </h2>
          <div>
            <p>
              I work across the whole product, from the React interface people see to the APIs,
              databases and cloud infrastructure behind it.
            </p>
            <p>
              My work spans AI that help people find answers in documents. Fintech, car hailing, e-commerce and real estate, and I’m always looking for new challenges to solve with software.
            </p>
            <p>
              I’m currently building AI-powered solutions as a Senior AI Engineer at Neotalent Conclusion.
            </p>
            <AiChat />
          </div>
        </section>
      )}
      {tech ? <Architecture /> : <Projects />}
      {tech && <Services />}
      <WorkExperienceTimeline />
      {!tech && <Music />}
      <Contact />
      {tech && <Terminal />}
    </main>
  );
}
