import { profile } from '../content/profile';

export default function Contact() {
  const contacts = [
    { label: 'EMAIL', value: profile.email || 'Address to be added', detail: 'For roles, collaborations, and thoughtful technical conversations.', href: profile.email ? `mailto:${profile.email}` : '' },
    { label: 'GITHUB', value: 'github.com/atconeyisland', detail: 'Source code, experiments, and project history.', href: profile.github },
    { label: 'LINKEDIN', value: profile.linkedin || 'Profile to be added', detail: 'Professional background and current work.', href: profile.linkedin },
    { label: 'RESUME', value: profile.resume ? 'View resume' : 'Resume to be added', detail: 'A concise overview of experience and skills.', href: profile.resume },
  ];
  return <section className="contact contact-papers" id="contact" aria-labelledby="contact-title">
    <div className="contact-papers__panel">
      <p className="eyebrow contact__eyebrow">CONTACT / ANVI TRIVEDI</p>
      <h2 className="contact__title" id="contact-title">Get in touch.</h2>
      <div className="contact-papers__intro">
        <p>Recruiting for software engineering or machine learning roles? I’m open to conversations about internships and early-career opportunities where I can build useful systems and keep growing.</p>
        <p>Have an idea, a product problem, or a project you think we’d enjoy untangling together? I’d love to hear about it. Reach out through any of the notes below.</p>
      </div>
    <div className="contact-papers__grid">{contacts.map((item) => {
      const content = <><span className="mono">{item.label}</span><strong>{item.value}</strong><small>{item.detail}</small>{item.href && <i aria-hidden="true">↗</i>}</>;
      return item.href
        ? <a key={item.label} className="contact-paper cursor-target" href={item.href} target={item.href.startsWith('mailto:') ? undefined : '_blank'} rel={item.href.startsWith('mailto:') ? undefined : 'noreferrer'}>{content}</a>
        : <div key={item.label} className="contact-paper is-pending">{content}</div>;
    })}</div>
    </div>
  </section>;
}
