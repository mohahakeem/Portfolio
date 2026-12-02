import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import FieldInput from '../../components/admin/FieldInput.jsx';
import api, { getErrorMessage } from '../../services/api.js';
import { resourceDefinitions } from '../../utils/resources.js';

function initialValues(definition, item = {}) {
  return Object.fromEntries(
    definition.fields.map((field) => [
      field.name,
      item[field.name] ??
        (field.type === 'checkbox'
          ? true
          : field.type === 'number'
            ? 0
            : field.type === 'lines'
              ? []
              : field.type === 'json'
                ? {}
                : field.name === 'websiteTitle'
                  ? 'Portfolio'
                  : ''),
    ]),
  );
}

function itemTitle(item, definition) {
  return (
    item.title ||
    item.name ||
    item.position ||
    item.qualification ||
    item.institution ||
    item.organization ||
    item.relationship ||
    definition.singular
  );
}

export default function ResourceManager() {
  const { resource } = useParams();
  const definition = resourceDefinitions[resource] || {
    title: 'Content',
    singular: 'entry',
    fields: [],
    singleton: false,
  };
  const validResource = Boolean(resourceDefinitions[resource]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState({});
  const [search, setSearch] = useState('');
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    if (!validResource) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/${resource}`);
      setItems(definition.singleton ? (data && Object.keys(data).length ? [data] : []) : data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [definition.singleton, resource, validResource]);

  useEffect(() => {
    setEditing(null);
    setValues({});
    load();
  }, [load]);

  const filteredItems = useMemo(
    () => items.filter((item) => JSON.stringify(item).toLowerCase().includes(search.toLowerCase())),
    [items, search],
  );

  if (!validResource)
    return (
      <div className="admin-page">
        <h1>Page not found</h1>
      </div>
    );

  function startCreate() {
    setFormError('');
    setEditing('new');
    setValues(initialValues(definition));
  }
  function startEdit(item) {
    setFormError('');
    setEditing(item._id || 'edit');
    setValues(initialValues(definition, item));
  }
  function updateField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }
  function serialize() {
    const output = {};
    for (const field of definition.fields) {
      const value = values[field.name];
      if (field.type === 'json' && typeof value === 'string') {
        try {
          output[field.name] = JSON.parse(value || '{}');
        } catch {
          throw new Error(`${field.label} must be valid JSON.`);
        }
      } else if (field.type === 'lines' && typeof value === 'string') {
        output[field.name] = value
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean);
      } else if (field.type === 'number') {
        output[field.name] = Number(value) || 0;
      } else {
        output[field.name] = value;
      }
    }
    return output;
  }
  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const body = serialize();
      if (definition.singleton) {
        await api.put(`/admin/${resource}`, body);
      } else if (editing === 'new') {
        await api.post(`/admin/${resource}`, body);
      } else {
        await api.put(`/admin/${resource}/${editing}`, body);
      }
      toast.success(`${definition.singular} saved.`);
      setEditing(null);
      await load();
    } catch (error) {
      const message = getErrorMessage(error);
      setFormError(message);
      if (error instanceof SyntaxError) setFormError(error.message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }
  async function remove(item) {
    if (!window.confirm(`Delete “${itemTitle(item, definition)}”? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/${resource}/${item._id}`);
      toast.success('Content deleted.');
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }
  async function move(item, direction) {
    const index = items.findIndex((entry) => entry._id === item._id);
    const next = index + direction;
    if (next < 0 || next >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[next]] = [reordered[next], reordered[index]];
    try {
      await Promise.all(reordered.map((entry, order) => api.put(`/admin/${resource}/${entry._id}`, { order })));
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow">CONTENT MANAGEMENT</span>
          <h1>{definition.title}</h1>
          <p>Manage the content displayed on your portfolio.</p>
        </div>
        {!definition.singleton && (
          <button className="button" onClick={startCreate}>
            <Plus size={17} /> Add {definition.singular}
          </button>
        )}
      </div>
      {definition.singleton && !editing && (
        <button className="button" onClick={() => startEdit(items[0] || {})}>
          <Edit3 size={16} /> Edit profile
        </button>
      )}
      {editing !== null && (
        <section className="editor-panel">
          <div className="editor-heading">
            <div>
              <span className="eyebrow">{editing === 'new' ? 'NEW ENTRY' : 'EDIT CONTENT'}</span>
              <h2>{editing === 'new' ? `Add ${definition.singular}` : definition.title}</h2>
            </div>
            <button className="icon-button" onClick={() => setEditing(null)} aria-label="Close editor">
              <X size={19} />
            </button>
          </div>
          <form onSubmit={save} className="resource-form">
            {definition.fields.map((field) => (
              <FieldInput
                key={field.name}
                field={field}
                value={values[field.name]}
                onChange={(value) => updateField(field.name, value)}
              />
            ))}
            {formError && (
              <p className="inline-error" role="alert">
                {formError}
              </p>
            )}
            <div className="form-actions">
              <button className="button" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button type="button" className="button button-quiet" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}
      {!definition.singleton && (
        <div className="list-toolbar">
          <label className="search-field">
            <Search size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${definition.title.toLowerCase()}…`}
            />
          </label>
          <span>
            {filteredItems.length} {filteredItems.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
      )}
      {loading ? (
        <div className="admin-empty">Loading content…</div>
      ) : definition.singleton ? (
        !editing && (
          <div className="singleton-summary">
            {items.length ? (
              <>
                <strong>{items[0].name || items[0].websiteTitle || 'Profile details'}</strong>
                <p>{items[0].headline || items[0].seoDescription || 'Add your professional profile details.'}</p>
              </>
            ) : (
              <p>Profile details are not set up yet. Add them to personalize your public website.</p>
            )}
          </div>
        )
      ) : filteredItems.length === 0 ? (
        <div className="admin-empty">
          <span className="empty-icon">
            <Plus size={20} />
          </span>
          <h3>No {definition.title.toLowerCase()} yet</h3>
          <p>Add an entry to start building this section.</p>
          <button className="button button-outline" onClick={startCreate}>
            <Plus size={16} /> Add {definition.singular}
          </button>
        </div>
      ) : (
        <div className="content-table">
          <div className="content-table-head">
            <span>CONTENT</span>
            <span>STATUS</span>
            <span>UPDATED</span>
            <span>ACTIONS</span>
          </div>
          {filteredItems.map((item) => (
            <article className="content-row" key={item._id}>
              <div className="content-row-title">
                <strong>{itemTitle(item, definition)}</strong>
                <span>{item.category || item.organization || item.email || item.description || ''}</span>
              </div>
              <span className={`status-tag ${item.published === false ? 'status-draft' : 'status-published'}`}>
                {item.published === false ? 'Unpublished' : 'Published'}
              </span>
              <span className="content-updated">
                {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : '—'}
              </span>
              <div className="row-actions">
                <button className="icon-button" onClick={() => move(item, -1)} aria-label="Move up" title="Move up">
                  <ArrowUp size={16} />
                </button>
                <button className="icon-button" onClick={() => move(item, 1)} aria-label="Move down" title="Move down">
                  <ArrowDown size={16} />
                </button>
                <button
                  className="icon-button"
                  onClick={() => startEdit(item)}
                  aria-label={`Edit ${itemTitle(item, definition)}`}
                  title="Edit"
                >
                  <Edit3 size={16} />
                </button>
                <button
                  className="icon-button delete-action"
                  onClick={() => remove(item)}
                  aria-label={`Delete ${itemTitle(item, definition)}`}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
