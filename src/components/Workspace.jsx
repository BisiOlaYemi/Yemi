import { useState, useRef, useEffect } from 'react';
import { Bodies, Body, Composite, Engine, Events, Runner, Sleeping } from 'matter-js';

const groups = {
  Frontend: ['TypeScript', 'React', 'Next.js', 'Tailwind'],
  Backend: ['Python', 'FastAPI', 'Node.js', 'NestJS'],
  Databases: ['MongoDB', 'PostgreSQL'],
  Cloud: ['AWS', 'Docker', 'GCP', 'Kubernetes'],
};
const tools = Object.values(groups).flat();

export function Stack() {
  const box = useRef(null);
  const [group, choose] = useState('All');
  const items = groups[group] || tools;
  useEffect(() => {
    const area = box.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const engine = Engine.create({ enableSleeping: true });
    const runner = Runner.create();
    const nodes = Array.from(area.children);
    let stones, drag;
    function reset() {
      drag = null;
      Composite.clear(engine.world, false);
      const w = area.clientWidth,
        h = area.clientHeight;
      const cols = Math.max(2, Math.floor(w / 136));
      stones = nodes.map((node, i) =>
        Bodies.rectangle(
          (((i % cols) + 0.5) * w) / cols,
          30 + Math.floor(i / cols) * 58,
          node.offsetWidth,
          node.offsetHeight,
          { chamfer: { radius: 16 }, restitution: 0.5 },
        ),
      );
      const wall = (...args) => Bodies.rectangle(...args, { isStatic: true });
      Composite.add(engine.world, [
        ...stones,
        wall(w / 2, h + 50, w, 100),
        wall(w / 2, -50, w, 100),
        wall(-50, h / 2, 100, h),
        wall(w + 50, h / 2, 100, h),
      ]);
    }
    function draw() {
      stones.forEach(({ position, angle }, i) => {
        nodes[i].style.transform =
          'translate(-50%, -50%) translate(' +
          position.x +
          'px,' +
          position.y +
          'px) rotate(' +
          angle +
          'rad)';
      });
    }
    function start(event) {
      const index = nodes.indexOf(event.target);
      if (index < 0 || drag) return;
      area.setPointerCapture(event.pointerId);
      drag = stones[index];
      Sleeping.set(drag, false);
      Body.setStatic(drag, true);
    }
    function move(event) {
      if (!drag) return;
      const rect = area.getBoundingClientRect();
      Body.setPosition(
        drag,
        {
          x: Math.min(rect.width - 64, Math.max(64, event.clientX - rect.left)),
          y: Math.min(rect.height - 55, Math.max(55, event.clientY - rect.top)),
        },
        true,
      );
    }
    function release() {
      if (!drag) return;
      const { x, y } = drag.velocity;
      Body.setStatic(drag, false);
      Body.setVelocity(drag, {
        x: Math.min(15, Math.max(-15, x)),
        y: Math.min(15, Math.max(-15, y)),
      });
      Body.setAngularVelocity(drag, 0.08);
      drag = null;
    }
    area.classList.add('active');
    reset();
    draw();
    Events.on(engine, 'afterUpdate', draw);
    const resize = new ResizeObserver(reset);
    resize.observe(area);
    const visible = new IntersectionObserver(([entry]) => {
      runner.enabled = entry.isIntersecting;
    });
    visible.observe(area);
    area.onpointerdown = start;
    area.onpointermove = move;
    area.onlostpointercapture = release;
    Runner.run(runner, engine);
    return () => {
      resize.disconnect();
      visible.disconnect();
      Events.off(engine, 'afterUpdate', draw);
      Runner.stop(runner);
      Engine.clear(engine);
      area.onpointerdown = area.onpointermove = area.onlostpointercapture = null;
    };
  }, [group]);

  return (
    <section className="chapter" id="stack">
      <h2 className="display">
        My <em>stack.</em>
      </h2>
      <div className="filters">
        {['All', ...Object.keys(groups)].map((name) => (
          <button key={name} onClick={() => choose(name)} aria-pressed={name === group}>
            {name}
          </button>
        ))}
      </div>
      <div ref={box} className="rocks">
        {items.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
    </section>
  );
}

const services = {
  Backend: 'I design APIs and data models with Node.js, NestJS, FastAPI and PostgreSQL.',
  Frontend: 'I build responsive interfaces in React, Next.js and TypeScript.',
  AI: 'I integrate AI into web products, including tools for asking questions about documents.',
  Cloud: 'I package services with Docker and automate deployments to cloud infrastructure.',
};

export function Services() {
  const [current, select] = useState('Backend');
  return (
    <section className="chapter services" id="services">
      <div aria-live="polite">
        <h2 className="display">
          {current}
          <br />
          <em>development.</em>
        </h2>
        <p>{services[current]}</p>
      </div>
      <div className="keyboard">
        {Object.keys(services).map((name) => (
          <button key={name} aria-pressed={name === current} onClick={() => select(name)}>
            {name}
          </button>
        ))}
      </div>
    </section>
  );
}

const commands = {
  whoami: 'Yemi Ogunrinde. Senior AI Engineer. Lisbon, Portugal.',
  stack: tools.join(', '),
  projects: 'Selected projects',
  services: Object.keys(services).join(', '),
  experience: 'Work experience',
  contact: 'ogunrinde_olayemi@yahoo.com',
};
const help = [...Object.keys(commands), 'clear', 'help'].join('  ·  ');

export function Terminal() {
  const [lines, setLines] = useState([['whoami', commands.whoami]]);
  const input = useRef(null);
  const log = useRef(null);
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [lines]);
  function run(value) {
    const command = value.trim().toLowerCase();
    input.current.value = '';
    input.current.focus({ preventScroll: true });
    if (!command) return;
    if (command === 'clear') return setLines([]);
    const valid = Object.hasOwn(commands, command);
    const result =
      command === 'help' ? help : valid ? commands[command] : 'Unknown command. Type help.';
    setLines((old) => [...old.slice(-29), [command, result]]);
    if (valid) window.location.hash = command === 'whoami' ? 'about' : command;
  }
  return (
    <aside className="console" aria-label="Portfolio terminal">
      <button onClick={() => run('help')}>Type help to see every command</button>
      <div ref={log} role="log">
        {lines.map(([command, result], i) => (
          <div key={i}>
            <span>yemi@workspace:~$ </span>
            {command}
            <p>{result}</p>
          </div>
        ))}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          run(input.current.value);
        }}
      >
        <label htmlFor="command">yemi@workspace:~$</label>
        <input
          id="command"
          ref={input}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck="false"
          aria-label="Terminal command"
        />
      </form>
    </aside>
  );
}
