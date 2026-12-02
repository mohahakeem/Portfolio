import { useEffect, useState } from 'react';
import { ArrowUpRight, Award, BriefcaseBusiness, FolderKanban, MessageSquare, Sparkles, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api.js';
import { resourceLabels } from '../../utils/resources.js';

const cards = [
  ['projects', 'Projects', FolderKanban, '/admin/projects'],
  ['skills', 'Skills', Sparkles, '/admin/skills'],
  ['services', 'Services', Wrench, '/admin/services'],
  ['certifications', 'Certifications', Award, '/admin/certifications'],
  ['acknowledgements', 'Acknowledgements', BriefcaseBusiness, '/admin/acknowledgements'],
  ['messages', 'Messages', MessageSquare, '/admin/messages'],
];

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then(({ data }) => setDashboard(data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow">YOUR WORKSPACE</span>
          <h1>Overview</h1>
          <p>A quick look at your portfolio and recent updates.</p>
        </div>
        <a className="button button-outline" href="/" target="_blank" rel="noreferrer">
          View portfolio <ArrowUpRight size={16} />
        </a>
      </div>
      {dashboard && (
        <div className="metric-grid">
          {cards.map((card) => {
            const [key, label, Icon, to] = card;
            return (
              <Link className="metric-card" key={key} to={to}>
                <span className="metric-icon">
                  <Icon size={18} />
                </span>
                <span className="metric-label">{label}</span>
                <strong>{dashboard.counts[key] ?? 0}</strong>
                <span className="metric-link">
                  Manage <ArrowUpRight size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      )}
      {dashboard && (
        <Link className="unread-banner" to="/admin/messages">
          <MessageSquare size={19} />
          <span>
            <strong>{dashboard.counts.unreadMessages || 0} unread messages</strong>
            <small>Check in with the people who reached out.</small>
          </span>
          <ArrowUpRight size={17} />
        </Link>
      )}
      <section className="admin-table-section">
        <div className="admin-section-heading">
          <div>
            <span className="eyebrow">CONTENT ACTIVITY</span>
            <h2>Recently updated</h2>
          </div>
        </div>
        {loading ? (
          <p className="admin-muted">Loading dashboard…</p>
        ) : dashboard?.recentlyUpdated?.length ? (
          <div className="recent-list">
            {dashboard.recentlyUpdated.map((item, index) => (
              <Link to={`/admin/${item.resource}`} className="recent-row" key={`${item.resource}-${item._id || index}`}>
                <span className="recent-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="recent-title">{item.title || item.name || 'Untitled item'}</span>
                <span className="recent-type">{resourceLabels[item.resource] || item.resource}</span>
                <span className="recent-date">
                  {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : ''}
                </span>
                <ArrowUpRight size={15} />
              </Link>
            ))}
          </div>
        ) : (
          <p className="admin-muted">{loading ? '' : 'Your content updates will show up here.'}</p>
        )}
      </section>
    </div>
  );
}
