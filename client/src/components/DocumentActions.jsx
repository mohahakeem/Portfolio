import { Download, ExternalLink } from 'lucide-react';
import api from '../services/api.js';

export function getDocumentActionUrl(fileUrl, action) {
  const apiBase = (api.defaults.baseURL || '/api').replace(/\/+$/, '');
  return `${apiBase}/public/files/${action}?url=${encodeURIComponent(fileUrl)}`;
}

export default function DocumentActions({
  url,
  label,
  className = '',
  viewClassName = 'document-action',
  downloadClassName = 'document-action',
}) {
  if (!url) return null;

  return (
    <div className={`document-actions ${className}`.trim()}>
      <a
        className={viewClassName}
        href={getDocumentActionUrl(url, 'preview')}
        target="_blank"
        rel="noopener noreferrer"
      >
        View {label} <ExternalLink size={14} />
      </a>
      <a className={downloadClassName} href={getDocumentActionUrl(url, 'download')}>
        Download {label} <Download size={14} />
      </a>
    </div>
  );
}
