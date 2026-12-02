import { useState } from 'react';
import { ArrowUp, Menu, X } from 'lucide-react';

const links = [
  ['About', '#about'],
  ['Skills', '#skills'],
  ['Services', '#services'],
  ['Work', '#projects'],
  ['Experience', '#experience'],
  ['Contact', '#contact'],
];

export function PublicHeader({ title = 'Portfolio', logo = '' }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="public-header">
      <a className="brand-mark" href="#home" aria-label={`${title}, home`}>
        {logo ? <img src={logo} alt="" /> : title}
      </a>
      <button
        className="mobile-menu-button"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close menu' : 'Open menu'}
      >
        {open ? <X size={21} /> : <Menu size={21} />}
      </button>
      <nav className={open ? 'public-nav public-nav-open' : 'public-nav'}>
        {links.map(([label, target]) => (
          <a key={target} href={target} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a className="button button-small header-contact" href="#contact">
        Let’s talk <span aria-hidden="true">↗</span>
      </a>
    </header>
  );
}

export function PublicFooter({ name, description, socialLinks = {} }) {
  return (
    <footer className="public-footer">
      <div>
        <a className="footer-name" href="#home">
          {name || 'Portfolio'}
        </a>
        <p>{description || 'Building thoughtful digital experiences and dependable technology.'}</p>
      </div>
      <div className="footer-links">
        {Object.entries(socialLinks)
          .filter(([, url]) => url)
          .map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noreferrer">
              {label} ↗
            </a>
          ))}
        <a href="/admin/login">Admin</a>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {name || 'Portfolio'}
        </span>
        <a href="#home" aria-label="Back to top">
          <ArrowUp size={16} /> Back to top
        </a>
      </div>
    </footer>
  );
}
