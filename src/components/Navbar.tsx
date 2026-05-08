import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Wrench, Home, HelpCircle, Users, Zap, User, LogIn, Menu, X, Shield } from 'lucide-react';
import { useUser } from '../context/UserContext';
import './Navbar.css';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, user } = useUser();

  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isSidebarOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/', icon: <Home size={18} /> },
    { name: 'How It Works', path: '/how-it-works', icon: <HelpCircle size={18} /> },
    ...(user?.role === 'user' || !user ? [{ name: 'Book', path: '/booking', icon: <Zap size={18} /> }] : []),
    ...(user?.role === 'admin' ? [{ name: 'Dashboard', path: '/admin-dashboard', icon: <Shield size={18} /> }] : []),
    ...(user?.role === 'mechanic' ? [{ name: 'Dashboard', path: '/mechanic-dashboard', icon: <Zap size={18} /> }] : []),
    { name: 'Mechanics', path: '/mechanics', icon: <Wrench size={18} /> },
    { name: 'About', path: '/about', icon: <Users size={18} /> },
  ];

  return (
    <nav className={`main-navbar ${isScrolled ? 'scrolled' : ''} ${isSidebarOpen ? 'sidebar-open' : ''}`}>
      <div className="nav-container">
        {/* Left: Logo */}
        <Link to="/" className="nav-logo">
          <div className="logo-icon neumorphic-raised">
            <Wrench size={20} strokeWidth={2.5} className="text-primary" />
          </div>
          <span className="logo-text">Helpra</span>
        </Link>

        {/* Center: Nav Links */}
        <div className="nav-links-desktop">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) => 
                `desktop-nav-item ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon">{link.icon}</span>
              <span className="nav-label">{link.name}</span>
            </NavLink>
          ))}
        </div>

        {/* Right: Profile/Login & Menu */}
        <div className="nav-actions">
          {isAuthenticated ? (
            <Link to="/profile" className="profile-trigger neumorphic-raised">
              <div className="avatar-small">
                <User size={16} />
              </div>
              <span className="username-text">{user?.username}</span>
            </Link>
          ) : (
            <Link to="/login" className="login-trigger neumorphic-raised">
              <LogIn size={18} />
              <span>Login</span>
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button 
            className="mobile-menu-toggle neumorphic-raised"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-label="Toggle Menu"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Sidebar Overlay */}
      <div 
        className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar Drawer */}
      <aside className={`sidebar-drawer ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="nav-logo">
            <div className="logo-icon neumorphic-raised">
              <Wrench size={20} strokeWidth={2.5} className="text-primary" />
            </div>
            <span className="logo-text">Helpra</span>
          </div>
          <button className="close-sidebar" onClick={() => setIsSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <div className="sidebar-content">
          <div className="sidebar-section">
            <h3 className="sidebar-title">Navigation</h3>
            <div className="sidebar-links">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === '/'}
                  className={({ isActive }) => 
                    `sidebar-link ${isActive ? 'active' : ''}`
                  }
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <span className="sidebar-icon">{link.icon}</span>
                  <span className="sidebar-label">{link.name}</span>
                </NavLink>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Account</h3>
            <div className="sidebar-links">
              {isAuthenticated ? (
                <NavLink 
                  to="/profile" 
                  className="sidebar-link"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <span className="sidebar-icon"><User size={18} /></span>
                  <span className="sidebar-label">My Profile</span>
                </NavLink>
              ) : (
                <NavLink 
                  to="/login" 
                  className="sidebar-link"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <span className="sidebar-icon"><LogIn size={18} /></span>
                  <span className="sidebar-label">Login / Sign Up</span>
                </NavLink>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <div className="mobile-bottom-nav">
        {navLinks.slice(0, 4).map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === '/'}
            className={({ isActive }) => 
              `bottom-nav-item ${isActive ? 'active' : ''}`
            }
          >
            <span className="bottom-nav-icon">{link.icon}</span>
            <span className="bottom-nav-label">{link.name}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
