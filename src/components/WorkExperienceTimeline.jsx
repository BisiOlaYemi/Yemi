
const experiences = [
  {
    title: 'Senior AI Engineer',
    company: 'Neotalent Conclusion',
    period: 'Sept 2026 - Present',
    description: 'Building AI-powered solutions as a Senior AI Engineer.'
  },
  {
    title: 'AI Full Stack Engineer',
    company: 'Singlelist Real Estate',
    period: 'Aug 2025 - Sept 2025',
    description: 'Developed full-stack solutions with a focus on AI-powered applications.'
  },
  {
    title: 'Backend Developer',
    company: 'Protonlabs Tech',
    period: '2024 - 2025',
    description: 'Collaborating with cross-functional teams to enhance backend functionalities, and contributing to the continuous improvement.'
  },
  {
    title: 'Backend Developer',
    company: 'Breezelearn Tech',
    period: '2023 - 2024',
    description: 'Crafted multiple endpoints aimed at performing end-to-end functionality of a smart restaurant application using Nest.js and ORM.'
  },
  {
    title: 'Full Stack Engineer',
    company: 'Careerhaven',
    period: '2022 - 2023',
    description: 'Developed front-end components using JavaScript (Next.js, React.js) using TypeScript. Designed and implemented back-end services using Node.js.'
  },
  {
    title: 'Software Developer',
    company: 'Readycars NG',
    period: '2020 - 2022',
    description: 'Facilitated the creation of user stories and web development lifecycle, with subsequent hands-on deliverables of a Car hire application for the company.'
  },
  {
    title: 'Backend Developer',
    company: 'Lidya Finance NG',
    period: '2018 - 2020',
    description: 'Developed and maintained scalable backend services for a secure and flexible credit infrastructure.'
  }
];

export default function WorkExperienceTimeline() {
  return <section className="chapter" id="experience">
    <h2 className="display">Work <em>experience.</em></h2>
    {experiences.map(job => <details key={job.company}>
      <summary><b>{job.company}</b><span>{job.title}</span><small>{job.period}</small></summary>
      <p>{job.description}</p>
    </details>)}
  </section>;
}
