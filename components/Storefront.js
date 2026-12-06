"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  BookOpen,
  Compass,
  FileText,
  Search,
  ExternalLink,
} from "lucide-react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import CategoryCard from "./CategoryCard";
import ProductCard from "./ProductCard";
import GuideCard from "./GuideCard";
import { categories, isPublishedProduct, matchesProduct, products } from "../data/catalog";
import { guides } from "../data/guides";

export default function Storefront() {
  const [category, setCategory] = useState("todos");
  const [search, setSearch] = useState("");
  const hasExamples = products.some((product) => !isPublishedProduct(product));
  const filteredProducts = products.filter((product) => {
    const matchesCategory = category === "todos" || product.category === category;
    return matchesCategory && matchesProduct(product, search);
  });

  return (
    <>
      <SiteHeader />

      <main>
        <section className="hero container">
          <div className="hero-copy">
            <h1>Aprende algo nuevo. <em>Encuentra nuevas oportunidades.</em></h1>
            <p>Descubre cursos, herramientas y recursos digitales para aprender, desarrollar tus habilidades y llevar tus ideas más lejos.</p>
            <div className="hero-actions">
              <a className="button button-coral" href="#productos">Explorar catálogo <ArrowUpRight size={19} /></a>
              <a className="hero-link" href="#categorias">Descubrir categorías <ArrowDown size={16} /></a>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-composition">
              <div className="hero-editorial-label">IDEAS PARA APRENDER</div>
              <div className="hero-device">
                <div className="hero-device-top"><span>klik<span>compra</span>.</span><span>RECURSOS DIGITALES</span></div>
                <div className="hero-device-content">
                  <div className="hero-device-copy"><span>EXPLORA A TU RITMO</span><strong>Siempre hay algo nuevo por aprender.</strong><div className="hero-device-rule" /></div>
                  <div className="hero-book"><BookOpen size={38} strokeWidth={1.3} /><span>APRENDER<br />A TU MANERA</span></div>
                </div>
                <div className="hero-device-bottom"><span>Cursos online</span><span>Guías digitales</span><span>Herramientas</span></div>
              </div>
              <div className="hero-paper"><span>UNA IDEA A LA VEZ</span><strong>Aprender.<br />Crear.<br />Avanzar.</strong><ArrowUpRight size={23} strokeWidth={1.4} /></div>
            </div>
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
              {hasExamples && <span className="sample-note">Incluye contenido de ejemplo</span>}
            </div>
            <div className="catalog-controls">
              <div className="filter-list" aria-label="Filtrar por categoría">
                {[{ slug: "todos", name: "Todos" }, ...categories].map(({ slug, name }) => (
                  <button key={slug} className={category === slug ? "filter active" : "filter"} aria-pressed={category === slug} onClick={() => setCategory(slug)}>{name}</button>
                ))}
              </div>
              <label className="search"><Search size={18} /><span className="sr-only">Buscar productos</span><input type="search" placeholder="Buscar producto o tema..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>
            </div>
            <div className="product-grid">
              {filteredProducts.map((product) => <ProductCard key={product.slug} product={product} />)}
            </div>
            {filteredProducts.length === 0 && <div className="empty-state"><Search size={24} /><p>No encontramos resultados. Prueba con otra búsqueda o categoría.</p><button onClick={() => { setSearch(""); setCategory("todos"); }}>Ver todos los productos</button></div>}
            {hasExamples && <p className="catalog-disclaimer">Las fichas identificadas como productos de ejemplo no están disponibles para comprar.</p>}
          </div>
        </section>

        <section className="container section guides-home">
          <div className="section-heading">
            <div><span className="section-kicker">INFORMACIÓN PARA DECIDIR</span><h2>Aprende antes de elegir.</h2><p>Preguntas y consejos para explorar recursos digitales con más claridad.</p></div>
            <a href="/guias" className="text-link">Ver guías <ArrowUpRight size={16} /></a>
          </div>
          <div className="guide-grid">{guides.slice(0, 2).map((guide) => <GuideCard key={guide.slug} guide={guide} />)}</div>
        </section>

        <section className="trust-section container" aria-labelledby="trust-title">
          <div className="trust-intro">
            <span className="section-kicker">CLARIDAD EN CADA PASO</span>
            <h2 id="trust-title">Así funciona <em>KlikCompra.</em></h2>
            <p>Descubre, infórmate y decide con calma antes de visitar la plataforma de venta.</p>
            <a href="/como-funciona" className="text-link">Conoce cómo funciona <ArrowUpRight size={16} /></a>
          </div>
          <div className="trust-items">
            <div className="trust-item"><span className="trust-icon"><Compass size={20} /></span><div><h3>1. Descubre</h3><p>Explora categorías y encuentra cursos y recursos digitales.</p></div></div>
            <div className="trust-item"><span className="trust-icon"><FileText size={20} /></span><div><h3>2. Infórmate</h3><p>Revisa el contenido, las características y las condiciones de cada producto.</p></div></div>
            <div className="trust-item"><span className="trust-icon"><ExternalLink size={20} /></span><div><h3>3. Compra en la plataforma</h3><p>Continúa a la página de venta indicada y revisa sus condiciones antes de comprar.</p></div></div>
            <p className="affiliate-note">Algunos enlaces podrán ser de afiliado y generar una comisión. <a href="/terminos">Conoce más</a>.</p>
          </div>
        </section>

        <section className="feature-section container section" id="nosotros">
          <div className="feature-art"><span>UNA IDEA<br />LO CAMBIA<br /><em>todo.</em></span></div>
          <div className="feature-copy"><span className="section-kicker">HOLA, SOMOS KLIKCOMPRA</span><h2>Las buenas ideas merecen ser <em>descubiertas.</em></h2><p>KlikCompra te ayuda a descubrir herramientas y conocimientos para avanzar. Reunimos información para que puedas evaluar alternativas antes de visitar la plataforma de venta.</p>
            <div className="feature-points"><span><Check size={16} /> Recursos para aprender y desarrollar habilidades</span><span><Check size={16} /> Información clara para evaluar alternativas</span><span><Check size={16} /> Distintas opciones para explorar a tu ritmo</span></div>
            <p className="feature-editorial"><a href="/criterios-editoriales">Conoce nuestros criterios editoriales <ArrowRight size={15} /></a></p>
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
