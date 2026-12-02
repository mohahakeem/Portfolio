import { useCallback, useEffect, useState } from 'react';
import { Mail, MailOpen, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api.js';

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [openMessage, setOpenMessage] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/messages', { params: search ? { search } : {} });
      setMessages(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleRead(message) {
    try {
      const { data } = await api.patch(`/admin/messages/${message._id}`, { read: !message.read });
      setMessages((current) => current.map((item) => (item._id === data._id ? data : item)));
      if (openMessage?._id === data._id) setOpenMessage(data);
      toast.success(data.read ? 'Marked as read.' : 'Marked as unread.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function remove(message) {
    if (!window.confirm(`Delete the message from ${message.name}?`)) return;
    try {
      await api.delete(`/admin/messages/${message._id}`);
      setMessages((current) => current.filter((item) => item._id !== message._id));
      if (openMessage?._id === message._id) setOpenMessage(null);
      toast.success('Message deleted.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function open(message) {
    setOpenMessage(message);
    if (!message.read) await toggleRead(message);
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow">INBOX</span>
          <h1>Messages</h1>
          <p>Contact form submissions from your portfolio.</p>
        </div>
      </div>
      <label className="search-field message-search">
        <Search size={16} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email or message…"
        />
      </label>
      <div className="messages-layout">
        <div className="message-list">
          {loading ? (
            <div className="admin-empty">Loading messages…</div>
          ) : messages.length === 0 ? (
            <div className="admin-empty">
              <span className="empty-icon">
                <Mail size={20} />
              </span>
              <h3>No messages found</h3>
              <p>Contact messages will appear here.</p>
            </div>
          ) : (
            messages.map((message) => (
              <button
                key={message._id}
                className={`message-list-item${openMessage?._id === message._id ? ' selected' : ''}${message.read ? '' : ' unread'}`}
                onClick={() => open(message)}
              >
                <span className="message-list-top">
                  <strong>{message.name}</strong>
                  <span>{new Date(message.createdAt).toLocaleDateString()}</span>
                </span>
                <span className="message-list-subject">{message.subject || 'No subject'}</span>
                <span className="message-list-preview">{message.message}</span>
              </button>
            ))
          )}
        </div>
        {openMessage && (
          <article className="message-detail">
            <div className="message-detail-actions">
              <span className={`status-tag ${openMessage.read ? 'status-published' : 'status-unread'}`}>
                {openMessage.read ? 'Read' : 'Unread'}
              </span>
              <button
                className="icon-button"
                onClick={() => toggleRead(openMessage)}
                aria-label={openMessage.read ? 'Mark unread' : 'Mark read'}
              >
                {openMessage.read ? <Mail size={17} /> : <MailOpen size={17} />}
              </button>
              <button
                className="icon-button delete-action"
                onClick={() => remove(openMessage)}
                aria-label="Delete message"
              >
                <Trash2 size={17} />
              </button>
            </div>
            <span className="eyebrow">{new Date(openMessage.createdAt).toLocaleString()}</span>
            <h2>{openMessage.subject || 'No subject'}</h2>
            <p className="message-sender">
              <strong>{openMessage.name}</strong>
              <a href={`mailto:${openMessage.email}`}>{openMessage.email}</a>
            </p>
            <div className="message-body">{openMessage.message}</div>
            <a
              className="button"
              href={`mailto:${openMessage.email}?subject=${encodeURIComponent(`Re: ${openMessage.subject || 'Your message'}`)}`}
            >
              Reply by email <Mail size={16} />
            </a>
          </article>
        )}
      </div>
    </div>
  );
}
