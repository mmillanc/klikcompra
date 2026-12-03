"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Search,
  ShieldCheck,
  ExternalLink,
  MessageCircle,
} from "lucide-react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import CategoryCard from "./CategoryCard";
import ProductCard from "./ProductCard";
import { categories, findCategory, normalizeSearch, products } from "../data/catalog";

export default function Storefront() {
  const [category, setCategory] = useState("todos");
  const [search, setSearch] = useState("");
  const filteredProducts = products.filter((product) => {
    const matchesCategory = category === "todos" || product.category === category;
    const query = normalizeSearch(search);
    const matchesSearch = normalizeSearch(`${product.title} ${product.description} ${findCategory(product.category)?.name} ${product.format}`).includes(query);
    return matchesCategory && matchesSearch;
  });

  return (
    <>
      <SiteHeader />

      <main>
        <section className="hero container">
          <div className="hero-copy">
            <h1>Encuentra algo que te haga <em>crecer.</em></h1>
            <p>Descubre cursos y recursos digitales para aprender, crear y avanzar a tu manera.</p>
            <div className="hero-actions">
              <a className="button button-coral" href="#productos">Explorar productos <ArrowUpRight size={19} /></a>
              <a className="hero-link" href="#categorias">Explorar categorías <ArrowDown size={16} /></a>
            </div>
          </div>
          <div className="hero-art" aria-label="Persona trabajando en un proyecto creativo">
            <div className="hero-photo" />
          </div>
        </section>

        <section className="categories-section container section" id="categorias">
          <div className="section-heading">
            <div><span className="section-kicker">ENCUENTRA TU LUGAR</span><h2>¿Qué te mueve hoy<span className="accent">?</span></h2><p>Hay una nueva idea esperándote en cada categoría.</p></div>
            <a href="/categorias" className="text-link">Ver todas <ArrowUpRight size={16} /></a>
          </div>
          <div className="category-grid">
            {categories.map((item, index) => <CategoryCard key={item.slug} category={item} index={index} />)}
          </div>
        </section>

        <section className="products-section section" id="productos">
          <div className="container">
            <div className="section-heading product-heading">
              <div><span className="section-kicker">UNA SELECCIÓN PARA TI</span><h2>Ideas que inspiran <span className="accent">acción.</span></h2><p>Explora posibilidades para aprender, crear y crecer.</p></div>
              <span className="sample-note">Contenido de ejemplo</span>
            </div>
            <div className="catalog-controls">
              <div className="filter-list" aria-label="Filtrar por categoría">
                {[{ slug: "todos", name: "Todos" }, ...categories].map(({ slug, name }) => (
                  <button key={slug} className={category === slug ? "filter active" : "filter"} aria-pressed={category === slug} onClick={() => setCategory(slug)}>{name}</button>
                ))}
              </div>
              <label className="search"><Search size={18} /><span className="sr-only">Buscar productos</span><input type="search" placeholder="Buscar algo nuevo..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>
            </div>
            <div className="product-grid">
              {filteredProducts.map((product) => <ProductCard key={product.slug} product={product} />)}
            </div>
            {filteredProducts.length === 0 && <div className="empty-state"><Search size={24} /><p>No encontramos resultados. Prueba con otra búsqueda o categoría.</p><button onClick={() => { setSearch(""); setCategory("todos"); }}>Ver todos los productos</button></div>}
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
          <div className="feature-art"><span>UNA IDEA<br />LO CAMBIA<br /><em>todo.</em></span></div>
          <div className="feature-copy"><span className="section-kicker">HOLA, SOMOS KLIKCOMPRA</span><h2>Las buenas ideas merecen ser <em>descubiertas.</em></h2><p>Creemos que aprender algo nuevo puede abrir puertas. Por eso reunimos ideas y recursos digitales para ayudarte a encontrar lo que sigue.</p>
            <div className="feature-points"><span><Check size={16} /> Explora a tu ritmo</span><span><Check size={16} /> Encuentra nuevas ideas</span></div>
            <a className="button button-dark" href="#productos">Comenzar a explorar <ArrowRight size={18} /></a>
          </div>
        </section>

        <section className="bottom-banner container">
          <div><span className="section-kicker">TU CURIOSIDAD TE TRAJO HASTA AQUÍ</span><h2>¿Y si hoy es el comienzo?</h2><p>Siempre hay algo nuevo por descubrir.</p></div>
          <a className="button button-light" href="#productos">Explorar productos <ArrowUpRight size={18} /></a>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
