"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Search, X } from "lucide-react";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnOutside(event) {
      if (!headerRef.current?.contains(event.target)) setMenuOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <>
      <div className="announcement">
        Descubre herramientas y conocimientos para avanzar
      </div>
      <header className="header" ref={headerRef}>
        <div className="header-inner container">
          <a href="/" className="logo" aria-label="KlikCompra, inicio">
            klik<span>compra</span><i>.</i>
          </a>
          <nav id="main-navigation" className={`nav ${menuOpen ? "nav-open" : ""}`} aria-label="Navegación principal">
            <a href="/" onClick={() => setMenuOpen(false)}>Inicio</a>
            <a href="/categorias" onClick={() => setMenuOpen(false)}>Categorías</a>
            <a href="/#productos" onClick={() => setMenuOpen(false)}>Productos</a>
            <a href="/guias" onClick={() => setMenuOpen(false)}>Guías</a>
            <a href="/comparativas" onClick={() => setMenuOpen(false)}>Comparativas</a>
            <a href="/como-funciona" onClick={() => setMenuOpen(false)}>Cómo funciona</a>
            <a href="/preguntas-frecuentes" onClick={() => setMenuOpen(false)}>Ayuda</a>
          </nav>
          <form className="header-search" action="/buscar" role="search">
            <label className="sr-only" htmlFor="header-search">Buscar productos, categorías y guías</label>
            <input id="header-search" name="q" type="search" placeholder="Buscar cursos o temas" maxLength={120} />
            <button type="submit" aria-label="Buscar"><Search size={18} /></button>
          </form>
          <a className="mobile-search" href="/buscar" aria-label="Ir a búsqueda"><Search size={21} /></a>
          <a className="header-catalog" href="/#productos"><span>Explorar </span>catálogo</a>
          <button ref={menuButtonRef} className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"} aria-expanded={menuOpen} aria-controls="main-navigation">
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </header>
    </>
  );
}
