"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Compass,
  Heart,
  Lightbulb,
  Palette,
  Search,
  Sparkles,
  Zap,
  ShieldCheck,
  ExternalLink,
  MessageCircle,
} from "lucide-react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

const categories = [
  { name: "Todos", icon: Compass },
  { name: "Negocios", icon: BriefcaseBusiness },
  { name: "Bienestar", icon: Heart },
  { name: "Creatividad", icon: Palette },
  { name: "Desarrollo personal", icon: Lightbulb },
];

// Productos de demostración: reemplazar por contenido y enlaces reales de afiliado.
const products = [
  {
    title: "De idea a negocio digital",
    description: "Una guía para darle forma a ese proyecto que tienes en mente.",
    category: "Negocios",
    format: "Curso online",
    image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Espacio de trabajo luminoso",
    color: "peach",
  },
  {
    title: "Haz espacio para ti",
    description: "Pequeñas prácticas para crear una rutina con más bienestar.",
    category: "Bienestar",
    format: "Programa digital",
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Persona practicando meditación al aire libre",
    color: "sage",
  },
  {
    title: "Crea contenido con intención",
    description: "Ideas y herramientas para comunicar lo que te apasiona.",
    category: "Creatividad",
    format: "Curso online",
    image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Personas trabajando en un proyecto creativo",
    color: "lavender",
  },
  {
    title: "Un paso más cerca de tus metas",
    description: "Recursos prácticos para avanzar a tu propio ritmo.",
    category: "Desarrollo personal",
    format: "Guía digital",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Persona escribiendo en un cuaderno",
    color: "yellow",
  },
];

export default function Storefront() {
  const [category, setCategory] = useState("Todos");
  const [search, setSearch] = useState("");
  const filteredProducts = products.filter((product) => {
    const matchesCategory = category === "Todos" || product.category === category;
    const query = search.trim().toLocaleLowerCase("es");
    const matchesSearch = `${product.title} ${product.description} ${product.category} ${product.format}`
      .toLocaleLowerCase("es")
      .includes(query);
    return matchesCategory && matchesSearch;
  });

  function selectCategory(name) {
    setCategory(name);
    document.getElementById("productos")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <SiteHeader />

      <main>
        <section className="hero container">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="dot" /> TU PRÓXIMO CAPÍTULO EMPIEZA AQUÍ</div>
            <h1>Hay mucho por <em>descubrir.</em></h1>
            <p>Ideas, cursos y recursos digitales para aprender algo nuevo y hacerlo a tu manera.</p>
            <div className="hero-actions">
              <a className="button button-coral" href="#productos">Encuentra tu próximo paso <ArrowUpRight size={19} /></a>
              <a className="hero-link" href="#categorias">Explorar categorías <ArrowDown size={16} /></a>
            </div>
            <div className="hero-note"><span className="note-icon"><Sparkles size={15} /></span> Un clic puede abrir muchas posibilidades.</div>
          </div>
          <div className="hero-art" aria-label="Persona trabajando en un proyecto creativo">
            <div className="hero-photo" />
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="art-label"><span>✳</span> PARA MENTES<br />CURIOSAS</div>
            <div className="floating-card"><span className="floating-icon"><Zap size={19} fill="currentColor" /></span><div><strong>Tu siguiente paso</strong><small>comienza con una idea.</small></div><ArrowUpRight size={18} /></div>
            <div className="art-index">01 / 04 <span>✦</span></div>
          </div>
          <div className="hero-bottom"><span>APRENDER</span><i>✳</i><span>CREAR</span><i>✳</i><span>CRECER</span><i>✳</i><span>REPETIR</span></div>
        </section>

        <section className="categories-section container section" id="categorias">
          <div className="section-heading">
            <div><span className="section-kicker">ENCUENTRA TU LUGAR</span><h2>¿Qué te mueve hoy<span className="accent">?</span></h2><p>Hay una nueva idea esperándote en cada categoría.</p></div>
            <a href="#productos" className="text-link">Ver todo <ArrowUpRight size={16} /></a>
          </div>
          <div className="category-grid">
            {categories.slice(1).map(({ name, icon: Icon }, index) => (
              <button key={name} className={`category-card category-${index + 1}`} onClick={() => selectCategory(name)}>
                <span className="category-icon"><Icon size={23} strokeWidth={1.6} /></span>
                <span className="category-name">{name}</span>
                <ArrowUpRight className="category-arrow" size={18} />
                <span className="category-number">0{index + 1}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="products-section section" id="productos">
          <div className="container">
            <div className="section-heading product-heading">
              <div><span className="section-kicker">UNA SELECCIÓN PARA TI</span><h2>Ideas que inspiran <span className="accent">acción.</span></h2><p>Explora posibilidades para aprender, crear y crecer.</p></div>
              <span className="sample-note"><Sparkles size={14} /> Contenido de ejemplo</span>
            </div>
            <div className="catalog-controls">
              <div className="filter-list" aria-label="Filtrar por categoría">
                {categories.map(({ name }) => (
                  <button key={name} className={category === name ? "filter active" : "filter"} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>
                ))}
              </div>
              <label className="search"><Search size={18} /><span className="sr-only">Buscar productos</span><input type="search" placeholder="Buscar algo nuevo..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>
            </div>
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <article className="product-card" key={product.title}>
                  <div className={`product-image ${product.color}`}>
                    <img src={product.image} alt={product.imageAlt} />
                    <span className="product-tag">{product.category}</span>
                    <span className="product-image-arrow"><ArrowUpRight size={18} /></span>
                  </div>
                  <div className="product-content">
                    <span className="product-format"><span /> {product.format}</span>
                    <h3>{product.title}</h3>
                    <p>{product.description}</p>
                    <div className="product-footer"><span>Producto de ejemplo</span><span className="product-plus" aria-hidden="true">+</span></div>
                  </div>
                </article>
              ))}
            </div>
            {filteredProducts.length === 0 && <div className="empty-state"><Search size={24} /><p>No encontramos resultados. Prueba con otra búsqueda o categoría.</p><button onClick={() => { setSearch(""); setCategory("Todos"); }}>Ver todos los productos</button></div>}
            <p className="catalog-disclaimer">Esta es una muestra visual. Los productos y enlaces de compra se incorporarán próximamente.</p>
          </div>
        </section>

        <section className="trust-section container" aria-labelledby="trust-title">
          <div className="trust-intro">
            <span className="section-kicker">CLARIDAD EN CADA PASO</span>
            <h2 id="trust-title">Descubre con <em>tranquilidad.</em></h2>
            <p>Queremos que sepas cómo funciona KlikCompra antes de elegir.</p>
            <a href="/como-funciona" className="text-link">Conoce cómo funciona <ArrowUpRight size={16} /></a>
          </div>
          <div className="trust-items">
            <div className="trust-item"><span className="trust-icon"><ExternalLink size={20} /></span><div><h3>Compra en la plataforma</h3><p>Los enlaces de afiliado podrán llevarte a Hotmart, donde revisas las condiciones antes de comprar.</p></div></div>
            <div className="trust-item"><span className="trust-icon"><ShieldCheck size={20} /></span><div><h3>Transparencia ante todo</h3><p>Podemos recibir una comisión por algunas compras realizadas desde nuestros enlaces.</p></div></div>
            <div className="trust-item"><span className="trust-icon"><MessageCircle size={20} /></span><div><h3>Información a tu alcance</h3><p>Conoce qué revisar sobre acceso, soporte y devoluciones antes de tomar una decisión.</p><a href="/preguntas-frecuentes">Ver preguntas frecuentes <ArrowRight size={14} /></a></div></div>
          </div>
        </section>

        <section className="feature-section container section" id="nosotros">
          <div className="feature-art"><div className="feature-star">✳</div><span>UNA IDEA<br />LO CAMBIA<br /><em>todo.</em></span><div className="feature-small">HECHO PARA<br />TU CURIOSIDAD ↗</div></div>
          <div className="feature-copy"><span className="section-kicker">HOLA, SOMOS KLIKCOMPRA</span><h2>Las buenas ideas merecen ser <em>descubiertas.</em></h2><p>Creemos que aprender algo nuevo puede abrir puertas. Por eso reunimos ideas y recursos digitales para ayudarte a encontrar lo que sigue.</p>
            <div className="feature-points"><span><Check size={16} /> Explora a tu ritmo</span><span><Check size={16} /> Encuentra nuevas ideas</span></div>
            <a className="button button-dark" href="#productos">Comenzar a explorar <ArrowRight size={18} /></a>
          </div>
        </section>

        <section className="bottom-banner container">
          <div><span className="section-kicker">TU CURIOSIDAD TE TRAJO HASTA AQUÍ</span><h2>¿Y si hoy es el comienzo?</h2><p>Siempre hay algo nuevo por descubrir.</p></div>
          <a className="button button-light" href="#productos">Explorar productos <ArrowUpRight size={18} /></a>
          <span className="banner-spark">✳</span>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
