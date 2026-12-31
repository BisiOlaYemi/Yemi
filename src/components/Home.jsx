import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiFolder, FiCode } from 'react-icons/fi';
import '@fontsource/anton/latin-400.css';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './portfolio.css';

export function Face({ machine = false }) {
  return <span aria-hidden="true" className={machine ? 'face robot' : 'face'} />;
}

export function Brand() {
  return (
    <Link className="badge" to="/" aria-label="Yemi Ogunrinde home">
      <span>
        <Face />
        <small>YEMI OG</small>
      </span>
      <b>Yemi Ogunrinde</b>
    </Link>
  );
}

export default function Home() {
  const [side, setSide] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    function choose(event) {
      if (event.key === 'ArrowLeft') setSide('human');
      if (event.key === 'ArrowRight') setSide('techie');
      if (event.key === 'Escape') setSide('');
      if (event.key === 'Enter' && side && event.target === document.body) navigate('/' + side);
    }
    window.addEventListener('keydown', choose);
    return () => window.removeEventListener('keydown', choose);
  }, [side, navigate]);

  return (
    <main className="folio gateway" data-side={side}>
      <h1 className="sr-only">Which side of me do you meet first?</h1>
      {['human', 'techie'].map((name, i) => (
        <div key={name} className={'pane ' + name}>
          <Face machine={!!i} />
          {i ? <span className="tagline">Senior Software & AI Engineer</span> : <Brand />}
          <div className="display question" aria-hidden="true">
            {i ? (
              <>
                Do you
                <br />
                <em>meet</em>
                <br />
                first?
              </>
            ) : (
              <>
                Which
                <br />
                side
                <br />
                of me
              </>
            )}
          </div>
          <section
            className="choice"
            onMouseEnter={() => setSide(name)}
            onMouseLeave={() => setSide('')}
          >
            <h2 className="display">{name}</h2>
            <p>
              {i
                ? 'Explore my stack, projects and services from the command line.'
                : 'Meet the person behind the products, from Lisbon to your screen.'}
            </p>
            <Link
              className="pill"
              to={'/' + name}
              onFocus={() => setSide(name)}
              onBlur={() => setSide('')}
            >
              <span>{i ? <FiCode /> : <FiFolder />}</span>
              <strong>{i ? 'Open the workspace' : 'View the portfolio'}</strong>
              <b>{name}</b>
            </Link>
          </section>
        </div>
      ))}
      <div className="arrows">
        {['human', 'techie'].map((name, i) => (
          <button
            key={name}
            aria-label={'Preview ' + name}
            aria-pressed={side === name}
            onClick={() => setSide(side === name ? '' : name)}
          >
            {i ? <FiArrowRight /> : <FiArrowLeft />}
          </button>
        ))}
      </div>
    </main>
  );
}
