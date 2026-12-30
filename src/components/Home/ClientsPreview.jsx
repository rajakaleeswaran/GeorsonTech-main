import React, { useState, useEffect } from 'react';
import '../../styles/Home.css';
import { fetchCollection, getAssetUrl } from '../../lib/dbHelper';

const LOCAL_CLIENT_LOGOS = {
  abb:       '/clients/abb.png',
  airtronic: '/clients/airtronic.jpg',
  barga:     '/clients/barga.jpg',
  chakr:     '/clients/chakr.png',
  drmilton:  '/clients/drmilton.jpg',
  gilbarco:  '/clients/gilbarco.png',
  lecs:      '/clients/lecs.jpg',
  marcus:    '/clients/marcus.jpg',
  norbar:    '/clients/norbar.png',
  radiant:   '/clients/radiant.png',
  ramco:     '/clients/ramco.jpg',
};

const DEFAULT_CLIENT_ITEMS = [
  { id: 'c1',  name: 'ABB',       logo_path: '/clients/abb.png' },
  { id: 'c2',  name: 'AIRTRONIC', logo_path: '/clients/airtronic.jpg' },
  { id: 'c3',  name: 'BARGA',     logo_path: '/clients/barga.jpg' },
  { id: 'c4',  name: 'CHAKR',     logo_path: '/clients/chakr.png' },
  { id: 'c5',  name: 'DRMILTON',  logo_path: '/clients/drmilton.jpg' },
  { id: 'c6',  name: 'GILBARCO',  logo_path: '/clients/gilbarco.png' },
  { id: 'c7',  name: 'LECS',      logo_path: '/clients/lecs.jpg' },
  { id: 'c8',  name: 'MARCUS',    logo_path: '/clients/marcus.jpg' },
  { id: 'c9',  name: 'NORBAR',    logo_path: '/clients/norbar.png' },
  { id: 'c10', name: 'RADIANT',   logo_path: '/clients/radiant.png' },
  { id: 'c11', name: 'RAMCO',     logo_path: '/clients/ramco.jpg' },
];

function findLocalClientSrc(name = '') {
  const key = String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const [k, src] of Object.entries(LOCAL_CLIENT_LOGOS)) {
    if (key.includes(k)) return src;
  }
  return '';
}

function MarqueeClientItem({ client }) {
  const localSrc = findLocalClientSrc(client.name);
  const rawPath = (client.logo_path || '').trim();
  const resolved = rawPath ? getAssetUrl(rawPath) : '';
  const initialSrc = localSrc && (!resolved || rawPath.startsWith('uploads/'))
    ? localSrc
    : (resolved || localSrc);
  const fallbackSrc = localSrc && localSrc !== initialSrc ? localSrc : '';
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const [failed, setFailed] = useState(!initialSrc);

  const handleError = () => {
    if (fallbackSrc && imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    } else {
      setFailed(true);
    }
  };

  return (
    <div
      className="client-logo-item"
      style={{
        background: 'white',
        padding: '10px 15px',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: '120px',
        height: '55px',
      }}
    >
      {!failed && imgSrc ? (
        <img
          src={imgSrc}
          alt={client.name}
          width={110}
          height={35}
          loading="eager"
          decoding="async"
          onError={handleError}
          style={{ width: 'auto', height: 'auto', maxHeight: '35px', maxWidth: '110px', objectFit: 'contain' }}
        />
      ) : (
        <span style={{ color: '#0f172a', fontWeight: 700, fontSize: '12px', whiteSpace: 'nowrap' }}>
          {client.name}
        </span>
      )}
    </div>
  );
}

function ClientsPreview() {
  const [clients, setClients] = useState(DEFAULT_CLIENT_ITEMS);

  useEffect(() => {
    fetchCollection('/clients', 'clients')
      .then(data => {
        if (Array.isArray(data)) {
          // Filter for Prestigious Clients only (category === 'Client' or null/default)
          const filtered = data
            .filter(c => (!c.status || c.status === 'Publish') && (c.category === 'Client' || !c.category))
            .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
          if (filtered.length > 0) {
            setClients(filtered);
          }
        }
      })
      .catch(err => console.error("Failed to load marquee clients:", err));
  }, []);

  return (
    <section className="clients-preview">
      <h2 className="clients-preview-title">
        Trusted by Industry Leaders
      </h2>

      <div className="clients-logo-marquee">
        <div className="clients-logo-track">
          {/* Double the list for seamless infinite CSS marquee scrolling */}
          {[...clients, ...clients].map((c, i) => (
            <MarqueeClientItem key={`${c.id || c.name}-${i}`} client={c} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ClientsPreview;
