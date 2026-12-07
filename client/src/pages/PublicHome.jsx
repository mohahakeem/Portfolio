import { useEffect, useMemo, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Blocks,
  Bot,
  Boxes,
  Brain,
  BriefcaseBusiness,
  Camera,
  CheckCircle2,
  Clipboard,
  Cloud,
  Code,
  Code2,
  CodeXml,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  Github,
  Globe,
  GraduationCap,
  Heart,
  Image,
  Layers,
  Linkedin,
  Lightbulb,
  LockKeyhole,
  Mail,
  MapPin,
  MessageSquare,
  Monitor,
  Network,
  Palette,
  PenTool,
  Rocket,
  Search,
  Server,
  Send,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Smartphone,
  Settings,
  Terminal,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import SectionHeading from '../components/SectionHeading.jsx';
import DocumentActions, { getDocumentActionUrl } from '../components/DocumentActions.jsx';
import { PublicFooter, PublicHeader } from '../components/PublicLayout.jsx';
import api, { getErrorMessage } from '../services/api.js';
import { formatDate } from '../utils/resources.js';

const lucideIconsByName = {
  blocks: Blocks,
  bot: Bot,
  boxes: Boxes,
  brain: Brain,
  briefcasebusiness: BriefcaseBusiness,
  camera: Camera,
  clipboard: Clipboard,
  cloud: Cloud,
  code: Code,
  code2: Code2,
  codexml: CodeXml,
  cpu: Cpu,
  database: Database,
  globe: Globe,
  graduationcap: GraduationCap,
  heart: Heart,
  image: Image,
  layers: Layers,
  lightbulb: Lightbulb,
  lockkeyhole: LockKeyhole,
  mail: Mail,
  message: MessageSquare,
  messagesquare: MessageSquare,
  monitor: Monitor,
  network: Network,
  palette: Palette,
  pentool: PenTool,
  rocket: Rocket,
  search: Search,
  server: Server,
  shield: Shield,
  shoppingcart: ShoppingCart,
  sparkles: Sparkles,
  star: Star,
  smartphone: Smartphone,
  terminal: Terminal,
  workflow: Workflow,
  wrench: Wrench,
  settings: Settings,
  zap: Zap,
};

function getLucideIcon(name, fallback) {
  if (typeof name !== 'string' || !name.trim()) return fallback;
  const normalizedName = name.replace(/[^a-z\d]/gi, '').toLowerCase();
  return Object.prototype.hasOwnProperty.call(lucideIconsByName, normalizedName)
    ? lucideIconsByName[normalizedName]
    : fallback;
}

const initialPortfolio = {
  profile: {},
  settings: {},
  skills: [],
  services: [],
  projects: [],
  experience: [],
  education: [],
  certifications: [],
  acknowledgements: [],
};

function Reveal({ children, className = '' }) {
  return (
    <Motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
    >
      {children}
    </Motion.div>
  );
}

function EmptyNote({ children }) {
  return <p className="empty-note">{children}</p>;
}

function AcknowledgementPortrait({ name, photograph }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (!photograph || imageFailed) {
    return (
      <div className="ack-photo-fallback" role="img" aria-label={`${name} portrait unavailable`}>
        <span aria-hidden="true">{name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</span>
        <small>PORTRAIT UNAVAILABLE</small>
      </div>
    );
  }

  return (
    <img
      className="ack-photo"
      src={photograph}
      alt={`${name} portrait`}
      loading="lazy"
      decoding="async"
      onError={() => setImageFailed(true)}
    />
  );
}

function CertificateMedia({ item }) {
  const [imageFailed, setImageFailed] = useState(false);
  const isPdf = item.image && (/\.pdf(?:$|[?#])/i.test(item.image) || /\/raw\/upload\//i.test(item.image));

  if (!item.image) {
    return (
      <div className="credential-image-fallback">
        <span className="credential-icon">
          <ShieldCheck size={19} />
        </span>
        <span>Certificate preview unavailable</span>
      </div>
    );
  }

  if (isPdf) {
    return (
      <div className="credential-file-indicator">
        <span className="credential-icon">
          <FileText size={19} />
        </span>
        PDF certificate
      </div>
    );
  }

  if (imageFailed) {
    return (
      <div className="credential-image-fallback">
        <span className="credential-icon">
          <ShieldCheck size={19} />
        </span>
        <span>Certificate image unavailable</span>
      </div>
    );
  }

  return (
    <a
      className="credential-image-link"
      href={getDocumentActionUrl(item.image, 'preview')}
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        className="credential-image"
        src={item.image}
        alt={`${item.name} certificate`}
        loading="lazy"
        onError={() => setImageFailed(true)}
      />
    </a>
  );
}

function SocialLink({ label, url }) {
  const Icon = /github/i.test(label) ? Github : /linkedin/i.test(label) ? Linkedin : ExternalLink;
  return url ? (
    <a href={url} target="_blank" rel="noreferrer" aria-label={label}>
      <Icon size={17} /> {label}
    </a>
  ) : null;
}

export default function PublicHome() {
  const [portfolio, setPortfolio] = useState(initialPortfolio);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api
      .get('/public/portfolio')
      .then(({ data }) => setPortfolio({ ...initialPortfolio, ...data }))
      .catch((error) =>
        toast.error(getErrorMessage(error, 'Could not load portfolio content.'), { id: 'portfolio-load-error' }),
      )
      .finally(() => setLoading(false));
  }, []);

  const { profile, settings } = portfolio;
  const projectCategories = useMemo(
    () => ['All', ...new Set(portfolio.projects.map((project) => project.category).filter(Boolean))],
    [portfolio.projects],
  );
  const visibleProjects = portfolio.projects.filter((project) => category === 'All' || project.category === category);
  const skillGroups = portfolio.skills.reduce((groups, skill) => {
    const key = skill.category || 'Other';
    groups[key] = [...(groups[key] || []), skill];
    return groups;
  }, {});

  useEffect(() => {
    document.title = settings.seoTitle || settings.websiteTitle || 'Portfolio';
    const description = settings.seoDescription || 'A personal portfolio and professional profile.';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [settings.seoDescription, settings.seoTitle, settings.websiteTitle]);

  async function submitContact(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setSending(true);
    try {
      const { data } = await api.post('/contact', values);
      toast.success(data.message);
      form.reset();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="public-site">
      <PublicHeader title={settings.websiteTitle || 'Portfolio'} logo={settings.logo} />
      <main>
        <section className="hero-section" id="home">
          <div className="hero-grid">
            <div className="hero-copy">
              <span className="hero-overline">
                <span className="status-dot" /> PERSONAL PORTFOLIO
              </span>
              <h1>
                {profile.name || (
                  <>
                    Thoughtful work.
                    <br />
                    Built with purpose.
                  </>
                )}
              </h1>
              {profile.headline && <p className="hero-role">{profile.headline}</p>}
              <p className="hero-intro">
                {profile.introduction ||
                  'A portfolio of work across full-stack development, cybersecurity, networking, and IT infrastructure.'}
              </p>
              <div className="hero-actions">
                <a className="button" href="#projects">
                  Explore my work <ArrowUpRight size={17} />
                </a>
                {profile.resumeUrl && (
                  <DocumentActions
                    url={profile.resumeUrl}
                    label="CV"
                    className="hero-document-actions"
                    viewClassName="button button-outline"
                    downloadClassName="button button-outline"
                  />
                )}
              </div>
              <div className="hero-socials">
                {Object.entries(profile.socialLinks || {}).map(([label, url]) => (
                  <SocialLink key={label} label={label} url={url} />
                ))}
              </div>
            </div>
            <div className="hero-portrait-wrap">
              <div className="portrait-frame">
                {profile.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={profile.name ? `${profile.name} portrait` : 'Profile portrait'}
                  />
                ) : (
                  <div className="portrait-placeholder">
                    <Code2 size={54} strokeWidth={1} />
                    <span>YOUR PORTRAIT</span>
                  </div>
                )}
              </div>
              <div className="portrait-caption">
                <span>PROFESSIONAL PORTFOLIO</span>
                <ArrowDownRight size={18} />
              </div>
              <div className="hero-orbit orbit-one" />
              <div className="hero-orbit orbit-two" />
            </div>
          </div>
          <div className="hero-bottom">
            <span>SCROLL TO EXPLORE</span>
            <span className="hero-bottom-line" />
          </div>
        </section>

        <section className="about-section section-pad" id="about">
          <div className="section-index">
            A LITTLE ABOUT ME
          </div>
          <div className="about-layout">
            <SectionHeading title="Curiosity, craft & a constant drive to learn."/>
            <Reveal className="about-copy">
              {profile.biography && <p className="about-lead">{profile.biography}</p>}
              <div className="about-details">
                {profile.background && <p>{profile.background}</p>}
                {profile.aspirations && <p>{profile.aspirations}</p>}
              </div>
              {profile.location && (
                <span className="location-tag">
                  <MapPin size={15} />
                  {profile.location}
                </span>
              )}
              {!profile.biography && !profile.background && !profile.aspirations && (
                <EmptyNote>Biography and background will appear here when added from the admin panel.</EmptyNote>
              )}
            </Reveal>
          </div>
        </section>

        <section className="skills-section section-pad" id="skills">
          <SectionHeading
            eyebrow="WHAT I WORK WITH"
            title="Skills & technologies"
            description="A growing toolkit built through practical work, curiosity, and continuous learning."
          />
          {loading ? (
            <EmptyNote>Loading portfolio…</EmptyNote>
          ) : portfolio.skills.length === 0 ? (
            <EmptyNote>Skills will appear here once they are added and published.</EmptyNote>
          ) : (
            <div className="skill-groups">
              {Object.entries(skillGroups).map(([group, skills]) => (
                <Reveal className="skill-group" key={group}>
                  <h3>{group}</h3>
                  <div className="skill-list">
                    {skills.map((skill) => {
                      const Icon = getLucideIcon(skill.icon, Sparkles);
                      return (
                        <span className="skill-pill" key={skill._id || skill.name} title={skill.icon || undefined}>
                          {skill.icon?.startsWith('http') ? (
                            <img src={skill.icon} alt="" />
                          ) : (
                            <Icon size={14} />
                          )}
                          {skill.name}
                          {skill.proficiency && <small>{skill.proficiency}</small>}
                        </span>
                      );
                    })}
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        <section className="services-section section-pad" id="services">
          <SectionHeading
            eyebrow="HOW I CAN HELP"
            title="Services"
            description="Practical technology solutions, thoughtfully tailored to the people and teams behind them."
          />
          {portfolio.services.length === 0 ? (
            <EmptyNote>Services will appear here once they are added and published.</EmptyNote>
          ) : (
            <div className="service-grid">
              {portfolio.services.map((service, index) => {
                const Icon = getLucideIcon(service.icon, Wrench);
                return (
                  <Reveal className="service-card" key={service._id || service.title}>
                    <span className="service-number">0{index + 1}</span>
                    {service.icon?.startsWith('http') ? (
                      <img className="service-icon-image" src={service.icon} alt="" />
                    ) : (
                      <Icon size={20} className="service-icon" />
                    )}
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <ArrowUpRight size={19} className="service-arrow" />
                  </Reveal>
                );
              })}
            </div>
          )}
        </section>

        <section className="projects-section section-pad" id="projects">
          <div className="projects-heading">
            <SectionHeading
              eyebrow="SELECTED WORK"
              title="Projects & case studies"
              description="A selection of ideas turned into useful, working experiences."
            />
            {projectCategories.length > 1 && (
              <div className="filter-list" aria-label="Filter projects">
                {projectCategories.map((item) => (
                  <button
                    key={item}
                    className={category === item ? 'filter-chip active' : 'filter-chip'}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
          {visibleProjects.length === 0 ? (
            <EmptyNote>Projects will appear here once they are added and published.</EmptyNote>
          ) : (
            <div className="project-grid">
              {visibleProjects.map((project, index) => (
                <Reveal
                  className="project-card"
                  key={project._id || project.title}
                >
                  <div className="project-image">
                    {project.coverImage ? (
                      <img src={project.coverImage} alt={`${project.title} project`} loading="lazy" />
                    ) : (
                      <div className="project-placeholder">
                        <Code2 size={38} />
                        <span>PROJECT {String(index + 1).padStart(2, '0')}</span>
                      </div>
                    )}
                    {project.featured && <span className="featured-label">FEATURED</span>}
                  </div>
                  {project.images?.length > 0 && (
                    <div className="project-gallery">
                      {project.images.map((image, imageIndex) => (
                        <img src={image} alt={`${project.title} image ${imageIndex + 1}`} loading="lazy" key={image} />
                      ))}
                    </div>
                  )}
                  <div className="project-meta">
                    <span>{project.category || 'PROJECT'}</span>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  {project.technologies?.length > 0 && (
                    <div className="tech-list">
                      {project.technologies.map((technology) => (
                        <span key={technology}>{technology}</span>
                      ))}
                    </div>
                  )}
                  <div className="project-links">
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noreferrer">
                        <Github size={16} /> Code
                      </a>
                    )}
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noreferrer">
                        Live project <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        <section className="experience-section section-pad" id="experience">
          <SectionHeading
            eyebrow="THE JOURNEY"
            title="Experience & education"
            description="The roles, learning, and experiences that continue to shape my work."
          />
          <div className="journey-grid">
            <div>
              <h3 className="subsection-title">
                <BriefcaseBusiness size={18} /> Experience
              </h3>
              {portfolio.experience.length === 0 ? (
                <EmptyNote>Experience will appear here when published.</EmptyNote>
              ) : (
                <div className="timeline">
                  {portfolio.experience.map((item) => (
                    <article className="timeline-item" key={item._id || item.position}>
                      <span className="timeline-dot" />
                      {item.logo && <img className="timeline-logo" src={item.logo} alt="" loading="lazy" />}
                      <span className="timeline-date">
                        {item.startDate || ''}
                        {item.startDate && ' — '}
                        {item.endDate || ''}
                      </span>
                      <h4>{item.position}</h4>
                      <p className="timeline-org">
                        {item.organization}
                        {item.employmentType && ` · ${item.employmentType}`}
                      </p>
                      {[...(item.responsibilities || []), ...(item.achievements || [])].length > 0 && (
                        <ul>
                          {[...(item.responsibilities || []), ...(item.achievements || [])].map((line, index) => (
                            <li key={`${line}-${index}`}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h3 className="subsection-title">
                <CheckCircle2 size={18} /> Education
              </h3>
              {portfolio.education.length === 0 ? (
                <EmptyNote>Education will appear here when published.</EmptyNote>
              ) : (
                <div className="timeline">
                  {portfolio.education.map((item) => (
                    <article className="timeline-item" key={item._id || item.qualification}>
                      <span className="timeline-dot" />
                      {item.logo && (
                        <img className="timeline-logo" src={item.logo} alt={`${item.institution} logo`} loading="lazy" />
                      )}
                      <span className="timeline-date">
                        {item.startDate || ''}
                        {item.startDate && ' — '}
                        {item.graduationDate || ''}
                      </span>
                      <h4>{item.qualification}</h4>
                      <p className="timeline-org">
                        {item.institution}
                        {item.fieldOfStudy && ` · ${item.fieldOfStudy}`}
                      </p>
                      {item.description && <p>{item.description}</p>}
                      {item.documentUrl && (
                        <DocumentActions
                          url={item.documentUrl}
                          label="supporting document"
                          className="timeline-document-actions"
                        />
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="credentials-section section-pad" id="certifications">
          <SectionHeading eyebrow="ALWAYS LEARNING" title="Certifications & training" />
          {portfolio.certifications.length === 0 ? (
            <EmptyNote>Certifications and training will appear here when published.</EmptyNote>
          ) : (
            <div className="credential-grid">
              {portfolio.certifications.map((item) => (
                <article className="credential-card" key={item._id || item.name}>
                  <CertificateMedia item={item} />
                  <span className="timeline-date">{formatDate(item.issueDate)}</span>
                  <h3>{item.name}</h3>
                  <p>{item.issuer}</p>
                  {item.image && (
                    <DocumentActions
                      url={item.image}
                      label="certificate"
                      className="credential-actions"
                    />
                  )}
                  {item.credentialUrl && (
                    <a href={item.credentialUrl} target="_blank" rel="noopener noreferrer">
                      View credential <ExternalLink size={14} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="acknowledgements-section section-pad" id="acknowledgements">
          <SectionHeading
            eyebrow="WITH GRATITUDE"
            title="Acknowledgements & Mentors"
            description="A sincere thank you to the people whose generosity, guidance, and encouragement have helped shape my journey."
          />
          {portfolio.acknowledgements.length === 0 ? (
            <EmptyNote>Acknowledgements will be shared here when they are added and published.</EmptyNote>
          ) : (
            <div className="ack-grid">
              {portfolio.acknowledgements.map((item) => (
                <article className="ack-card" key={item._id || item.name}>
                  <div className="ack-photo-frame">
                    <AcknowledgementPortrait name={item.name} photograph={item.photograph} />
                  </div>
                  <div className="ack-person">
                    <strong>{item.name}</strong>
                    <span>{[item.relationship, item.organization].filter(Boolean).join(' · ')}</span>
                  </div>
                  <span className="ack-quote" aria-hidden="true">“</span>
                  <p className="ack-message">{item.appreciation}</p>
                  {item.contribution && <p className="ack-contribution">{item.contribution}</p>}
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noreferrer" className="ack-link">
                      Connect <ArrowUpRight size={14} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="contact-section section-pad" id="contact">
          <div className="contact-intro">
            <span className="eyebrow">LET’S CONNECT</span>
            <h2>
              Have something
              <br />
              <em>in mind?</em>
            </h2>
            <p>
              Whether it’s a project, opportunity, or a good conversation about technology, I’d love to hear from you.
            </p>
            <div className="contact-details">
              {profile.email && (
                <a href={`mailto:${profile.email}`}>
                  <Mail size={17} />
                  {profile.email}
                </a>
              )}
              {profile.phone && (
                <a href={`tel:${profile.phone}`}>
                  <span className="phone-icon">+</span>
                  {profile.phone}
                </a>
              )}
              {profile.location && (
                <span>
                  <MapPin size={17} />
                  {profile.location}
                </span>
              )}
              {Object.entries(profile.socialLinks || {}).map(([label, url]) => (
                <SocialLink key={label} label={label} url={url} />
              ))}
            </div>
          </div>
          <form className="contact-form" onSubmit={submitContact}>
            <h3>Send a message</h3>
            <label className="form-field">
              <span>Your name *</span>
              <input name="name" required maxLength="120" autoComplete="name" />
            </label>
            <label className="form-field">
              <span>Email address *</span>
              <input name="email" type="email" required maxLength="254" autoComplete="email" />
            </label>
            <label className="form-field">
              <span>Subject</span>
              <input name="subject" maxLength="180" />
            </label>
            <label className="form-field">
              <span>Your message *</span>
              <textarea name="message" rows="5" required maxLength="5000" />
            </label>
            <button className="button" type="submit" disabled={sending}>
              {sending ? 'Sending…' : 'Send message'} <Send size={16} />
            </button>
          </form>
        </section>
      </main>
      <PublicFooter name={profile.name} description={profile.footerDescription} socialLinks={profile.socialLinks} />
    </div>
  );
}
