import React, { useState, useEffect, useRef } from 'react';
import { NavLink } from "react-router-dom";
import Logo from '../assets/Logo/Georson.png';
import TopBar from './TopBar';
import { useScrollHeader } from '../hooks/useScrollHeader';
import '../styles/Components.css';
import { FaBars } from 'react-icons/fa';

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const scrolled = useScrollHeader({ enterThreshold: 80, exitThreshold: 24 });
  const topbarContentRef = useRef(null);
  const navRef = useRef(null);

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu  = () => setIsOpen(false);

  // Measure expanded topbar & navbar heights so layout padding and anchor offsets
  // stay in sync without shifting page content during scroll collapse.
  useEffect(() => {
    const root = document.documentElement;
    const topbarEl = topbarContentRef.current;
    const navEl = navRef.current;

    const syncHeights = () => {
      const topbarHeight = topbarEl ? topbarEl.getBoundingClientRect().height : 30;
      const navHeight = navEl ? navEl.getBoundingClientRect().height : 80;
      const topbarMaxHeight = Math.ceil(topbarHeight + 6);
      const expandedHeaderHeight = Math.round(topbarHeight + navHeight);

      root.style.setProperty('--topbar-max-height', `${topbarMaxHeight}px`);
      root.style.setProperty('--navbar-height', `${Math.round(navHeight)}px`);
      root.style.setProperty('--header-height', `${expandedHeaderHeight}px`);
    };

    syncHeights();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(syncHeights);
      if (topbarEl) observer.observe(topbarEl);
      if (navEl) observer.observe(navEl);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', syncHeights, { passive: true });
    return () => window.removeEventListener('resize', syncHeights);
  }, []);

  const navLinks = [
    { to: "/",          label: "HOME" },
    { to: "/about",     label: "ABOUT US" },
    { to: "/services",  label: "SERVICES" },
    { to: "/products",  label: "PRODUCTS" },
    { to: "/industries",label: "INDUSTRIES" },
    { to: "/clients",   label: "CLIENTS" },
    { to: "/blog",      label: "BLOG" },
    { to: "/enquiry",   label: "ENQUIRY" },
  ];

  return (
    <>
      <header className={`site-header${scrolled ? " scrolled" : ""}`}>
        {/* Top contact bar stays mounted and collapses smoothly on scroll */}
        <TopBar scrolled={scrolled} contentRef={topbarContentRef} />

        {/* Main navigation bar */}
        <div
          ref={navRef}
          className={`navbar-container${scrolled ? " scrolled" : ""}`}
        >
          {/* Logo */}
          <div className="navbar-left">
            <div className="navbar-logo-wrapper">
              <NavLink to="/" onClick={closeMenu}>
                <img src={Logo} alt="Georson Tech Pvt. Ltd" className="navbar-logo" />
              </NavLink>
            </div>
          </div>

          {/* Hamburger */}
          <button
            className={`navbar-hamburger${isOpen ? ' open' : ''}`}
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            <FaBars />
          </button>

          {/* Nav Links */}
          <nav className={`navbar-links ${isOpen ? 'active' : ''}`}>
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={closeMenu}
                className={({ isActive }) => isActive ? "nav-active" : ""}
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Overlay for mobile drawer */}
      {isOpen && <div className="navbar-overlay" onClick={closeMenu} />}
    </>
  );
}

export default Navbar;