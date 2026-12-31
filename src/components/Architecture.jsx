import { useState } from 'react';
import {
  FiArrowUpRight,
  FiFileText,
  FiShoppingBag,
  FiCalendar,
  FiUsers,
  FiCreditCard,
  FiFilm,
  FiGlobe,
  FiSearch,
  FiCpu,
  FiCheck,
  FiTruck,
  FiMessageCircle,
  FiList,
  FiGrid,
  FiUser,
  FiDollarSign,
  FiLayers,
} from 'react-icons/fi';
import projects from '../data/projects';
import './architecture.css';

// Illustrative product flows, independent of each provider's internal infrastructure.
const flows = {
  AskYourPDF: [
    ['PDF', 'Upload a document', FiFileText],
    ['Search', 'Find relevant passages', FiSearch],
    ['Answer', 'Read the response', FiMessageCircle],
    ['Index', 'Organize the text'],
  ],
  Bountip: [
    ['Visitor', 'Open the site', FiUser],
    ['Browse', 'Explore the product', FiGrid],
    ['Connect', 'Get in touch', FiMessageCircle],
    ['Content', 'Product details'],
  ],
  Lewk: [
    ['Storefront', 'Choose a garment', FiShoppingBag],
    ['Checkout', 'Confirm the order', FiCreditCard],
    ['Delivery', 'Ship the items', FiTruck],
    ['Inventory', 'Track available sizes'],
  ],
  ReadyCars: [
    ['Search', 'Choose rental dates', FiCalendar],
    ['Availability', 'Find a vehicle', FiSearch],
    ['Booking', 'Confirm the rental', FiCheck],
    ['Fleet', 'Vehicle records'],
  ],
  SeamlessHR: [
    ['Employee', 'Start a request', FiUser],
    ['Review', 'Route for approval', FiUsers],
    ['Decision', 'Notify the employee', FiCheck],
    ['HR records', 'Log the outcome'],
  ],
  FinPay: [
    ['Payment', 'Enter an amount', FiDollarSign],
    ['Processing', 'Check the details', FiCreditCard],
    ['Receipt', 'Show payment status', FiFileText],
    ['Ledger', 'Record the transfer'],
  ],
  'Video to PDF/PPT': [
    ['Video', 'Select a recording', FiFilm],
    ['Frames', 'Extract key images', FiLayers],
    ['Export', 'Create slides or PDF', FiFileText],
    ['Assets', 'Collect frames'],
  ],
  'Web Scraper': [
    ['Page', 'Enter a URL', FiGlobe],
    ['Parser', 'Extract data', FiCpu],
    ['Results', 'Review the output', FiList],
    ['Dataset', 'Store rows'],
  ],
};

function Slab({ x = 0, y = 0, scale = 1, tone = 'base', children }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className={'slab ' + tone}>
      <path fill="var(--side)" d="M-138 0h276v14q0 7-10 12L14 89q-14 8-28 0L-128 26q-10-5-10-12Z" />
      <path fill="#0002" d="M0 81 138 0v14q0 7-10 12L14 89q-7 4-14 4Z" />
      <path
        fill="var(--top)"
        stroke="var(--rim)"
        strokeWidth="2"
        d="M-128 -11 -14 -75Q0 -83 14 -75L128 -11Q148 0 128 11L14 75Q0 83-14 75L-128 11Q-148 0-128-11Z"
      />
      {children}
    </g>
  );
}
function Server({ icon: Icon }) {
  return (
    <g>
      {[0, 1, 2].map((n) => (
        <g key={n} transform={'translate(0 ' + -25 * n + ')'}>
          <Slab tone="ivory" y={-28} scale={0.72} />
          <circle cx="-86" cy="-12" r="4" fill="#746f6c" />
          <path d="M-76 -7l38 21" stroke="#847e7b" strokeWidth="3" />
        </g>
      ))}
      <g className="floating-chip">
        <Slab tone="purple" y={-149} scale={0.72} />
        <g transform="translate(0 -149) scale(1 .65) rotate(-35)">
          <Icon size={74} x={-37} y={-37} strokeWidth={2.6} />
        </g>
      </g>
    </g>
  );
}
function Database() {
  return [0, 1, 2].map((i) => (
    <g key={i} transform={'translate(0 ' + -i * 34 + ')'}>
      <path
        fill="url(#metal)"
        stroke="#fff"
        strokeWidth="3"
        d="M-66 -38v34a66 36 0 0 0 132 0v-34Z"
      />
      <ellipse rx="66" ry="36" cy="-38" fill="#fffcf6" />
      {[16, 34, 51].map((r) => (
        <ellipse
          key={r}
          rx={r}
          ry={r * 0.55}
          cy="-38"
          fill="none"
          stroke={r === 16 ? '#7525e8' : '#d4cec6'}
          strokeWidth="3"
        />
      ))}
      <circle cx="40" cy="3" r="4" fill="white" />
    </g>
  ));
}
function Diagram({ steps }) {
  const Input = steps[0][2],
    Output = steps[2][2];
  return (
    <figure className="diagram">
      <svg viewBox="0 0 880 636" aria-hidden="true">
        <defs>
          <linearGradient id="metal">
            <stop stopColor="#d0cac3" />
            <stop offset=".48" stopColor="#f4efe9" />
            <stop offset=".5" stopColor="#c9c4bd" />
            <stop offset="1" stopColor="#928e89" />
          </linearGradient>
          <marker id="tip" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
            <path fill="white" d="M0 0 5 2.5 0 5Z" />
          </marker>
        </defs>
        <Slab x={420} y={210} />
        <Slab x={150} y={365} scale={0.97} />
        <Slab x={698} y={365} scale={1.04} />
        <Slab x={420} y={523} />
        {['M225 318L341 252', 'M493 251L611 317', 'M220 410L341 480'].map((path) => (
          <g key={path} fill="none" strokeWidth={5} strokeLinecap="round">
            <path d={path} stroke="#625f5a" />
            <path className="signal" d={path} stroke="white" markerEnd="url(#tip)" />
          </g>
        ))}
        <g transform="translate(420 210)">
          <Server icon={steps[1][2]} />
        </g>
        <g transform="translate(150 343) scale(1 .62) rotate(-32)">
          <rect x="-92" y="-63" width="184" height="140" rx="20" fill="#aaa59f" />
          <rect
            x="-92"
            y="-71"
            width="184"
            height="134"
            rx="20"
            fill="#17141a"
            stroke="#fffcf6"
            strokeWidth="8"
          />
          <Input size={76} x={-38} y={-43} color="#b188ff" strokeWidth={2.5} />
        </g>
        <g transform="translate(698 344) scale(1 .59) rotate(-32)">
          {[-1, 1].map((x) =>
            [-1, 1].map((y) => (
              <g key={x + ',' + y} transform={`translate(${x * 52} ${y * 41})`}>
                <rect x="-46" y="-24" width="92" height="73" rx="11" fill="#ada9a4" />
                <rect
                  x="-46"
                  y="-35"
                  width="92"
                  height="70"
                  rx="11"
                  fill="#242126"
                  stroke="white"
                  strokeWidth="5"
                />
                <Output size={42} x="-21" y="-21" color={x === y ? '#bb91ff' : '#fff'} />
              </g>
            )),
          )}
        </g>
        <g transform="translate(420 523)">
          <Database />
        </g>
      </svg>
      <figcaption>
        {steps.map(([name, detail]) => (
          <div key={name}>
            <b className="display">{name}</b>
            <span>{detail}</span>
          </div>
        ))}
      </figcaption>
    </figure>
  );
}

export default function Architecture() {
  const [selected, select] = useState(projects[0]);
  return (
    <section className="architecture" id="projects" aria-label="Project architecture">
      <div className="project-index">
        <h2>Project architecture</h2>
        <div className="project-options">
          {projects.map((project) => (
            <button
              key={project.name}
              className="display"
              aria-pressed={selected === project}
              onClick={() => select(project)}
            >
              {project.name}
            </button>
          ))}
        </div>
        <p>{selected.description}</p>
        <a href={selected.url} target="_blank" rel="noreferrer">
          View project <FiArrowUpRight />
        </a>
      </div>
      <div className="drawing" aria-live="polite">
        <Diagram key={selected.name} steps={flows[selected.name]} />
        <small>Conceptual flow · {selected.name}</small>
      </div>
    </section>
  );
}
