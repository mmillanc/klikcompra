"use client";

import { useState } from "react";
import { ArrowUpRight, Menu, Sparkles, X } from "lucide-react";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="announcement">
        <Sparkles size={14} aria-hidden="true" />
        Un mundo de ideas para tu próximo paso
        <span>✳</span>
        Descubre a tu ritmo
      </div>
      <header className="header">
        <div className="header-inner container">
          <a href="/" className="logo" aria-label="KlikCompra, inicio">
            klik<span>compra</span><i>.</i>
          </a>
          <nav className={`nav ${menuOpen ? "nav-open" : ""}`} aria-label="Navegación principal">
            <a href="/#categorias" onClick={() => setMenuOpen(false)}>Categorías</a>
            <a href="/#productos" onClick={() => setMenuOpen(false)}>Explorar productos</a>
            <a href="/como-funciona" onClick={() => setMenuOpen(false)}>Cómo funciona</a>
            <a href="/preguntas-frecuentes" onClick={() => setMenuOpen(false)}>Ayuda</a>
          </nav>
          <a className="header-cta" href="/#productos">Explorar <ArrowUpRight size={16} /></a>
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"} aria-expanded={menuOpen}>
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </header>
    </>
  );
}
