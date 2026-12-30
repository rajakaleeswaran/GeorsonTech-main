import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaCogs, FaIndustry, FaBolt, FaTint, FaCar, FaBuilding, FaTools, FaLaptopCode } from 'react-icons/fa';
import { fetchCollection, getCachedCollection, getAssetUrl } from '../../lib/dbHelper';

// Local optimized industrial cover images (zero external Unsplash dependency)
export const SECTOR_IMAGES = {
  'electrical-engineering': '/industries/electrical.jpg',
  'coal-mining-material-handling': '/industries/material-handling.jpg',
  'marine': '/industries/consultancy.jpg',
  'automobile': '/industries/robotics.jpg',
  'tyre': '/industries/mechanical.jpg',
  'cement': '/industries/infrastructure.jpg',
  'pharmaceutical': '/industries/esd-electronics.jpg',
  'food-beverage': '/industries/manufacturing.jpg',
  'tool': '/industries/cnc-tools.jpg',
  'electronics-assembly': '/industries/esd-electronics.jpg',
  'solar-renewable-energy': '/industries/utilities.jpg',
  'energy': '/industries/electrical.jpg',
  'materials': '/industries/material-handling.jpg',
  'industrial-manufacturing': '/industries/manufacturing.jpg',
  'consumer-products': '/industries/showcase.jpg',
  'healthcare': '/industries/panel-testing.jpg',
  'information-technology': '/industries/industry-4-0.jpg',
  'communication-services': '/industries/scada-software.jpg',
  'utilities': '/industries/utilities.jpg',
  'infrastructure-real-estate': '/industries/infrastructure.jpg',
  'automotive': '/industries/robotics.jpg',
  'process-chemical': '/industries/scada-software.jpg',
};

export const DEFAULT_INDUSTRY_IMAGE = '/industries/default-industrial.jpg';

export function getSectorFallbackImage(slug = '', name = '') {
  const cleanSlug = String(slug || '').toLowerCase().trim();
  const baseSlug = cleanSlug.replace(/-industries$/, '');
  if (SECTOR_IMAGES[cleanSlug]) return SECTOR_IMAGES[cleanSlug];
  if (SECTOR_IMAGES[baseSlug]) return SECTOR_IMAGES[baseSlug];

  const text = `${cleanSlug} ${name}`.toLowerCase();
  if (text.includes('electr') || text.includes('power')) return '/industries/electrical.jpg';
  if (text.includes('auto') || text.includes('robot')) return '/industries/robotics.jpg';
  if (text.includes('cement') || text.includes('infra') || text.includes('build')) return '/industries/infrastructure.jpg';
  if (text.includes('solar') || text.includes('util') || text.includes('energy')) return '/industries/utilities.jpg';
  if (text.includes('coal') || text.includes('mining') || text.includes('material')) return '/industries/material-handling.jpg';
  if (text.includes('tool') || text.includes('cnc')) return '/industries/cnc-tools.jpg';
  if (text.includes('scada') || text.includes('process') || text.includes('chem') || text.includes('comm')) return '/industries/scada-software.jpg';
  if (text.includes('iot') || text.includes('tech') || text.includes('it')) return '/industries/industry-4-0.jpg';
  if (text.includes('esd') || text.includes('electro') || text.includes('pharma')) return '/industries/esd-electronics.jpg';
  if (text.includes('marine') || text.includes('offshore')) return '/industries/consultancy.jpg';
  return DEFAULT_INDUSTRY_IMAGE;
}

const DEFAULT_SECTORS = [
  { id: 1, name: "Electrical Engineering Industries", slug: "electrical-engineering", sort_order: 10, icon: <FaBolt />, desc: "Advanced PCC/MCC panels, energy management, and cabling layouts." },
  { id: 2, name: "Coal, Mining & Material Handling Industries", slug: "coal-mining-material-handling", sort_order: 20, icon: <FaIndustry />, desc: "Heavy conveyors, automated chute control, and material flow tracking." },
  { id: 3, name: "Marine Industries", slug: "marine", sort_order: 30, icon: <FaTint />, desc: "Seawater piping systems, vessel automation, and corrosion-resistant panels." },
  { id: 4, name: "Automobile Industries", slug: "automobile", sort_order: 40, icon: <FaCar />, desc: "Assembly line jigs, weld cell integration, and AGV systems." },
  { id: 5, name: "Tyre Industries", slug: "tyre", sort_order: 50, icon: <FaCogs />, desc: "Curing press automation, mixer temperature controls, and sorting logic." },
  { id: 6, name: "Cement Industries", slug: "cement", sort_order: 60, icon: <FaBuilding />, desc: "Raw mill controls, rotary kiln thermal mapping, and packer automation." },
  { id: 7, name: "Pharmaceutical Industries", slug: "pharmaceutical", sort_order: 70, icon: <FaTools />, desc: "Batch production reporting, FDA 21 CFR compliance, and cleanrooms." },
  { id: 8, name: "Food & Beverage Industries", slug: "food-beverage", sort_order: 80, icon: <FaTint />, desc: "Automated filling lines, bottling SCADA, and CIP system logic." },
  { id: 9, name: "Tool Industries", slug: "tool", sort_order: 90, icon: <FaTools />, desc: "CNC machine tool loading, jig calibrations, and tool changer automation." },
  { id: 10, name: "Electronics & Assembly Industries", slug: "electronics-assembly", sort_order: 100, icon: <FaLaptopCode />, desc: "Precision picking, ESD protection systems, and high-speed inspection." },
  { id: 11, name: "Solar & Renewable Energy Industries", slug: "solar-renewable-energy", sort_order: 110, icon: <FaBolt />, desc: "PV inverter tracking controls, battery storage systems, and solar SCADA." },
  { id: 12, name: "Energy Sector", slug: "energy", sort_order: 120, icon: <FaBolt />, desc: "High voltage grids, distribution load shedding, and smart metering." },
  { id: 13, name: "Materials Sector", slug: "materials", sort_order: 130, icon: <FaIndustry />, desc: "Bulk dry material handling, silicones, and compounding plant setups." },
  { id: 14, name: "Industrial Manufacturing", slug: "industrial-manufacturing", sort_order: 140, icon: <FaCogs />, desc: "Custom machine jigs, operator workbenches, and assembly lines." },
  { id: 15, name: "Consumer Products", slug: "consumer-products", sort_order: 150, icon: <FaBuilding />, desc: "High speed picking arrays, packing machinery, and labelers." },
  { id: 16, name: "Healthcare Sector", slug: "healthcare", sort_order: 160, icon: <FaTools />, desc: "Cleanroom filtration loops, temperature monitoring, and medical assembly." },
  { id: 17, name: "Information Technology", slug: "information-technology", sort_order: 170, icon: <FaLaptopCode />, desc: "Edge gateway telemetry, database servers, and IoT portals." },
  { id: 18, name: "Communication Services", slug: "communication-services", sort_order: 180, icon: <FaLaptopCode />, desc: "Fiber optic line routing, modbus telemetry, and remote site radios." },
  { id: 19, name: "Utilities Sector", slug: "utilities", sort_order: 190, icon: <FaTint />, desc: "Water pumping networks, power line monitors, and treatment plants." },
  { id: 20, name: "Infrastructure & Real Estate", slug: "infrastructure-real-estate", sort_order: 200, icon: <FaBuilding />, desc: "Commercial fit-outs, building automation panels, and switchboards." }
];

function getSectorIcon(name = '', slug = '') {
  const text = (name + ' ' + slug).toLowerCase();
  if (text.includes('bolt') || text.includes('electrical') || text.includes('solar') || text.includes('energy')) return <FaBolt />;
  if (text.includes('marine') || text.includes('water') || text.includes('beverage') || text.includes('utilities')) return <FaTint />;
  if (text.includes('car') || text.includes('automobile')) return <FaCar />;
  if (text.includes('cement') || text.includes('building') || text.includes('infrastructure')) return <FaBuilding />;
  if (text.includes('tool') || text.includes('pharma') || text.includes('health')) return <FaTools />;
  if (text.includes('electronic') || text.includes('tech') || text.includes('communication')) return <FaLaptopCode />;
  if (text.includes('tyre') || text.includes('manufacturing') || text.includes('cogs')) return <FaCogs />;
  return <FaIndustry />;
}

function SectorsGrid() {
  const initialCached = getCachedCollection('industries')
    .filter(i => !i.status || i.status === 'Publish')
    .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));

  const [sectors, setSectors] = useState(initialCached.length > 0 ? initialCached : DEFAULT_SECTORS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCollection('/industries', 'industries')
      .then(data => {
        if (!active) return;
        if (Array.isArray(data) && data.length > 0) {
          const published = data.filter(i => !i.status || i.status === 'Publish');
          const sorted = [...published].sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
          setSectors(sorted);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const displayList = sectors.length > 0 ? sectors : DEFAULT_SECTORS;
  const gridVariantClass =
    displayList.length === 1
      ? 'sectors-grid sectors-grid--cols-1'
      : displayList.length === 2 || displayList.length === 4
        ? 'sectors-grid sectors-grid--cols-2'
        : displayList.length === 3
          ? 'sectors-grid sectors-grid--cols-3'
          : 'sectors-grid';

  return (
    <section id="industries-grid" style={{ padding: '80px 20px', background: '#ffffff' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div className="text-center" style={{ marginBottom: '50px' }}>
          <span className="section-label" style={{ color: '#0093DD' }}>Industrial Sectors</span>
          <h2 style={{ fontSize: '32px', fontWeight: '800', color: '#0f172a', margin: '10px 0' }}>Industries We Serve</h2>
          <p style={{ color: '#64748b', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
            Click on any sector card to view detailed engineering solutions, challenges, and related products.
          </p>
        </div>

        {loading ? (
          <p className="text-center" style={{ color: '#64748b' }}>Loading industrial sectors...</p>
        ) : (
          <div className={gridVariantClass}>
            {displayList.map((ind, idx) => {
              const itemSlug = ind.slug || ind.name?.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
              const fallbackImg = getSectorFallbackImage(itemSlug, ind.name);
              const imgSrc = ind.image_path
                ? getAssetUrl(ind.image_path)
                : fallbackImg;

              const icon = ind.icon || getSectorIcon(ind.name, itemSlug);

              return (
                <Link 
                  key={ind.id || idx} 
                  to={`/industries/${itemSlug}`}
                  className="industry-card"
                  style={{
                    display: 'block',
                    background: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.02)',
                    textDecoration: 'none',
                    position: 'relative',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)';
                    e.currentTarget.style.boxShadow = '0 12px 20px rgba(0,147,221,0.12)';
                    const overlay = e.currentTarget.querySelector('.card-overlay');
                    if (overlay) overlay.style.opacity = '1';
                    const iconEl = e.currentTarget.querySelector('.card-icon');
                    if (iconEl) iconEl.style.transform = 'scale(1.1) rotate(10deg)';
                    const title = e.currentTarget.querySelector('.card-title');
                    if (title) title.style.color = '#0093DD';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.02)';
                    const overlay = e.currentTarget.querySelector('.card-overlay');
                    if (overlay) overlay.style.opacity = '0';
                    const iconEl = e.currentTarget.querySelector('.card-icon');
                    if (iconEl) iconEl.style.transform = 'scale(1) rotate(0deg)';
                    const title = e.currentTarget.querySelector('.card-title');
                    if (title) title.style.color = '#0f172a';
                  }}
                >
                  {/* Image Container with Zoom effect */}
                  <div style={{ height: '170px', overflow: 'hidden', position: 'relative', background: '#f1f5f9' }}>
                    <img
                      src={imgSrc || fallbackImg}
                      alt={ind.name}
                      width={640}
                      height={360}
                      loading="lazy"
                      decoding="async"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallbackImg;
                      }}
                    />
                    {/* Blue transparent overlay */}
                    <div className="card-overlay" style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(0,147,221,0.65), transparent)',
                      opacity: 0,
                      transition: 'opacity 0.3s ease'
                    }} />
                    
                    {/* Icon Bubble */}
                    <div className="card-icon" style={{
                      position: 'absolute',
                      bottom: '12px',
                      right: '12px',
                      background: '#0093DD',
                      color: '#ffffff',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '16px',
                      transition: 'all 0.3s ease',
                      zIndex: 3
                    }}>
                      {icon}
                    </div>
                  </div>

                  {/* Content Body */}
                  <div style={{ padding: '20px' }}>
                    <h3 className="card-title" style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 8px', transition: 'color 0.2s' }}>
                      {ind.name}
                    </h3>
                    <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '16px', height: '60px', overflow: 'hidden' }}>
                      {ind.desc || ind.description || ind.short_description}
                    </p>
                    <span style={{ fontSize: '12.5px', color: '#0093DD', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      Explore Solutions <FaArrowRight style={{ fontSize: '10px' }} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default SectorsGrid;
