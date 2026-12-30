import React, { useState, useEffect } from "react";
import "../../styles/Home.css";
import { fetchCollection, getAssetUrl } from "../../lib/dbHelper";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

import brandBg from "../../assets/Home/goalinnumImg.png";

/* Auto-import all local brand logos (excluding section banner titleImg.png) */
const images = import.meta.glob("../../assets/Brands/*.{png,jpg,jpeg,svg,webp}", {
  eager: true,
});

const brandImageMap = {};
const FALLBACK_BRANDS = [];

Object.entries(images).forEach(([path, module]) => {
  const filename = path.split('/').pop().toLowerCase();
  if (filename === 'titleimg.png') return;
  const src = module.default;
  brandImageMap[filename] = src;
  FALLBACK_BRANDS.push({
    name: filename.replace(/\.[^.]+$/, ''),
    src,
    width: 180,
    height: 50,
  });
});

/* Optimized local public assets for core global brands (served from /public/brands/) */
const LOCAL_BRAND_LOGOS = [
  { match: 'siemens',    name: 'Siemens',             src: '/brands/siemens.jpg',             width: 480, height: 86 },
  { match: 'schneider',  name: 'Schneider Electric',  src: '/brands/schneider-electric.jpg',  width: 480, height: 142 },
  { match: 'abb',        name: 'ABB',                 src: '/brands/abb.png',                 width: 348, height: 143 },
  { match: 'mitsubishi', name: 'Mitsubishi Electric', src: '/brands/mitsubishi-electric.svg', width: 360, height: 80 },
  { match: 'omron',      name: 'Omron Automation',    src: '/brands/omron.png',               width: 480, height: 100 },
];

const DEFAULT_BRAND_LIST = LOCAL_BRAND_LOGOS.map((b, idx) => ({
  id: `local-${idx + 1}`,
  name: b.name,
  logo_path: b.src,
  width: b.width,
  height: b.height,
  category: 'Brand',
  status: 'Publish',
  sort_order: (idx + 1) * 10,
}));

function findLocalBrandMeta(name = '') {
  const lower = String(name).toLowerCase();
  return LOCAL_BRAND_LOGOS.find((entry) => lower.includes(entry.match)) || null;
}

function resolveBrandLogo(brand) {
  if (!brand) return { primary: '', fallback: '', width: 180, height: 50 };

  const localMeta = findLocalBrandMeta(brand.name);
  const path = (brand.logo_path || '').trim();

  // Direct public / absolute / data URL
  if (
    path.startsWith('/brands/') ||
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:')
  ) {
    return {
      primary: path,
      fallback: localMeta && localMeta.src !== path ? localMeta.src : '',
      width: brand.width || localMeta?.width || 180,
      height: brand.height || localMeta?.height || 50,
    };
  }

  // Filename match against bundled src/assets/Brands/
  if (path) {
    const filename = path.split('/').pop().toLowerCase();
    if (brandImageMap[filename]) {
      return {
        primary: brandImageMap[filename],
        fallback: localMeta?.src || '',
        width: brand.width || localMeta?.width || 180,
        height: brand.height || localMeta?.height || 50,
      };
    }

    // Remote / Supabase Storage path fallback (only when a path actually exists)
    const resolvedUrl = getAssetUrl(path);
    if (resolvedUrl) {
      return {
        primary: resolvedUrl,
        fallback: localMeta?.src || '',
        width: brand.width || localMeta?.width || 180,
        height: brand.height || localMeta?.height || 50,
      };
    }
  }

  // Missing logo_path -> use optimized local brand asset by name match
  if (localMeta) {
    return {
      primary: localMeta.src,
      fallback: '',
      width: localMeta.width,
      height: localMeta.height,
    };
  }

  return { primary: '', fallback: '', width: 180, height: 50 };
}

function BrandLogoCard({ brand }) {
  const { primary, fallback, width, height } = resolveBrandLogo(brand);
  const [imgSrc, setImgSrc] = useState(primary || fallback);
  const [failed, setFailed] = useState(!(primary || fallback));

  useEffect(() => {
    const next = primary || fallback;
    setImgSrc(next);
    setFailed(!next);
  }, [primary, fallback]);

  const handleError = () => {
    if (fallback && imgSrc !== fallback) {
      setImgSrc(fallback);
    } else {
      setFailed(true);
    }
  };

  return (
    <div className="brand-card" title={brand.name}>
      {!failed && imgSrc ? (
        <img
          src={imgSrc}
          alt={brand.name}
          width={width}
          height={height}
          loading="eager"
          decoding="async"
          onError={handleError}
        />
      ) : (
        <span className="brand-wordmark-fallback">{brand.name}</span>
      )}
    </div>
  );
}

function DealWithBrand() {
  const [dbBrands, setDbBrands] = useState([]);

  useEffect(() => {
    // 1. Check local cache first (saved by Admin)
    try {
      const cachedStr = localStorage.getItem('cms_cache_clients');
      if (cachedStr) {
        const cached = JSON.parse(cachedStr);
        if (Array.isArray(cached)) {
          const brands = cached
            .filter(c => (!c.status || c.status === 'Publish') && c.category === 'Brand')
            .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
          if (brands.length > 0) {
            setDbBrands(brands);
            return;
          }
        }
      }
    } catch (_) {}

    // 2. Fetch from DB/API
    fetchCollection('/clients', 'clients')
      .then(data => {
        if (Array.isArray(data)) {
          const filtered = data
            .filter(c => (!c.status || c.status === 'Publish') && c.category === 'Brand')
            .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
          if (filtered.length > 0) {
            setDbBrands(filtered);
          }
        }
      })
      .catch(err => console.error("Failed to load slider brands:", err));
  }, []);

  const slides = dbBrands.length > 0
    ? dbBrands
    : (DEFAULT_BRAND_LIST.length > 0 ? DEFAULT_BRAND_LIST : FALLBACK_BRANDS.map((f, i) => ({
        id: `asset-${i}`,
        name: f.name,
        logo_path: f.src,
        width: f.width,
        height: f.height,
      })));

  const canLoopDesktop = slides.length > 5;

  return (
    <section
      className="brand-section"
      style={{ backgroundImage: `url(${brandBg})` }}
    >
      <div className="brand-overlay">
        <h2 className="brand-title">DEAL WITH GLOBAL BRANDS</h2>

        <div className="brand-slider">
          <Swiper
            modules={[Autoplay]}
            spaceBetween={24}
            slidesPerView={Math.min(5, slides.length)}
            slidesPerGroup={1}
            loop={canLoopDesktop}
            watchSlidesProgress={true}
            autoplay={
              slides.length > 2
                ? { delay: 2500, disableOnInteraction: false }
                : false
            }
            breakpoints={{
              1024: {
                slidesPerView: Math.min(5, slides.length),
                slidesPerGroup: canLoopDesktop ? 5 : 1,
                loop: canLoopDesktop,
              },
              768: {
                slidesPerView: Math.min(3, slides.length),
                slidesPerGroup: 1,
                loop: slides.length > 3,
              },
              0: {
                slidesPerView: Math.min(2, slides.length),
                slidesPerGroup: 1,
                loop: slides.length > 2,
              },
            }}
          >
            {slides.map((brand, index) => (
              <SwiperSlide key={brand.id || `${brand.name}-${index}`}>
                <BrandLogoCard brand={brand} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}

export default DealWithBrand;
