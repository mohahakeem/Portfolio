import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api.js';

export default function FieldInput({ field, value, onChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const stringValue =
    field.type === 'json'
      ? JSON.stringify(value ?? {}, null, 2)
      : field.type === 'lines'
        ? Array.isArray(value)
          ? value.join('\n')
          : (value ?? '')
        : (value ?? '');

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Files must be 8 MB or smaller.');
      event.target.value = '';
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      const { data } = await api.post('/admin/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(data.url);
      toast.success('File uploaded.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  const props = {
    id: field.name,
    value: stringValue,
    required: field.required,
    placeholder: field.placeholder,
    onChange: (event) => onChange(event.target.value),
  };
  if (field.type === 'checkbox') {
    return (
      <label className="checkbox-field" htmlFor={field.name}>
        <input
          id={field.name}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>{field.label}</span>
      </label>
    );
  }
  if (field.type === 'upload') {
    return (
      <div className="upload-field">
        <label htmlFor={field.name}>{field.label}</label>
        <div className="upload-row">
          <input {...props} readOnly placeholder="No file selected" />
          <button
            type="button"
            className="button button-outline"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            <Upload size={15} /> {uploading ? 'Uploading…' : 'Upload'}
          </button>
          <input ref={inputRef} className="visually-hidden" type="file" accept={field.accept} onChange={handleUpload} />
        </div>
        {typeof value === 'string' && value.match(/\.(png|jpe?g|webp|svg)(\?.*)?$/i) && (
          <img className="upload-preview" src={value} alt="" />
        )}
      </div>
    );
  }
  if (field.type === 'textarea' || field.type === 'json' || field.type === 'lines') {
    return (
      <label className="form-field" htmlFor={field.name}>
        <span>
          {field.label}
          {field.required && <b> *</b>}
        </span>
        <textarea {...props} rows={field.type === 'json' ? 6 : 4} spellCheck={field.type !== 'json'} />
        {field.type === 'json' && (
          <small>Enter a valid JSON object, for example {'{ "LinkedIn": "https://…" }'}.</small>
        )}
      </label>
    );
  }
  return (
    <label className="form-field" htmlFor={field.name}>
      <span>
        {field.label}
        {field.required && <b> *</b>}
      </span>
      <input {...props} type={field.type || 'text'} />
    </label>
  );
}
