import React from 'react'

interface MediaFile {
  id?: number
  name?: string
  url?: string
  alt?: string
  alternativeText?: string
}

interface ContentSection {
  id?: number
  heading?: string
  text?: string
  image?: MediaFile
  cta_text?: string
  cta_link?: string
  layout?: string
}

interface PageData {
  title: string
  slug: string
  content?: string
  seo_title?: string
  seo_description?: string
  html_head?: string
  hero_title?: string
  hero_subtitle?: string
  hero_badge?: string
  hero_image?: MediaFile
  cta_text?: string
  cta_link?: string
  sections?: ContentSection[]
  template?: string
  faq_title?: string
  FAQ?: { id?: number; question: string; answer: string }[]
}

interface SiteData {
  name: string
  url: string
  site_name?: string
  accent_color?: string
  footer_text?: string
  allow_indexing?: boolean
  logo?: MediaFile
  login_text?: string
  register_text?: string
  redirect_link?: string
  pages?: PageData[]
  header_menu?: any[]
  footer_menu?: any[]
}

const getMediaAlt = (media?: MediaFile | null, fallback = '') => {
  if (!media) return fallback
  return media.alt || media.alternativeText || media.name || fallback
}

const styles = `
  .z0eacr7ylggr {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #0a0a0a;
    color: #fff;
    min-height: 100vh;
  }

  .avjz7rgza5ry {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    padding: 1.5rem 3rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 100;
    background: rgba(10, 10, 10, 0.9);
    backdrop-filter: blur(20px);
  }

  .c3hxxtweq9ud {
    font-size: 1.25rem;
    font-weight: 700;
    color: #fff;
    text-decoration: none;
  }

  .sa91gd6oqu9z {
    display: flex;
    gap: 2.5rem;
    align-items: center;
  }

  .sa91gd6oqu9z a {
    color: rgba(255,255,255,0.7);
    text-decoration: none;
    font-size: 0.9rem;
    font-weight: 500;
    transition: color 0.3s;
  }

  .sa91gd6oqu9z a:hover {
    color: #fff;
  }

  .m9piw8as9alq {
    min-height: 100vh;
    display: flex;
    align-items: center;
    position: relative;
    overflow: hidden;
  }

  .wd6hmnn074is {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
  }

  .kc9kao92mbas {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.7) 50%, rgba(10,10,10,0.3) 100%);
  }

  .gm558juuwv97 {
    position: relative;
    padding: 0 3rem;
    max-width: 50%;
  }

  .vcs2nebjk1qf {
    display: inline-block;
    background: linear-gradient(135deg, #ff6b6b, #ff8e53);
    color: #fff;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 1.5rem;
  }

  .m9piw8as9alq h1 {
    font-size: 4.5rem;
    font-weight: 700;
    line-height: 1.05;
    margin-bottom: 1.5rem;
    letter-spacing: -0.03em;
  }

  .m9piw8as9alq p {
    font-size: 1.25rem;
    color: rgba(255,255,255,0.7);
    line-height: 1.7;
    margin-bottom: 2.5rem;
    max-width: 500px;
  }

  .zutgfxj1qx28 {
    display: inline-block;
    background: #fff;
    color: #0a0a0a;
    padding: 1rem 2.5rem;
    font-size: 1rem;
    font-weight: 600;
    text-decoration: none;
    transition: transform 0.3s, box-shadow 0.3s;
  }

  .zutgfxj1qx28:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(255,255,255,0.2);
  }

  .gfnuodcsfxnz {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.3);
    color: #fff;
    margin-left: 1rem;
  }

  .gfnuodcsfxnz:hover {
    background: rgba(255,255,255,0.1);
    box-shadow: none;
  }

  .zymen4o3481w {
    min-height: 100vh;
    display: flex;
    position: relative;
  }

  .zymen4o3481w:nth-child(even) {
    flex-direction: row-reverse;
  }

  .pgwo7ljdho3z {
    width: 50%;
    background-size: cover;
    background-position: center;
  }

  .q2n3n0ynjmaz {
    width: 50%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 4rem 5rem;
    background: #0a0a0a;
  }

  .zymen4o3481w:nth-child(even) .q2n3n0ynjmaz {
    background: #111;
  }

  .zymen4o3481w h2 {
    font-size: 3rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
    letter-spacing: -0.02em;
  }

  .k0d1ex4vgwcb {
    font-size: 1.125rem;
    color: rgba(255,255,255,0.7);
    line-height: 1.8;
  }

  .zymen4o3481w .zutgfxj1qx28 {
    margin-top: 2.5rem;
    align-self: flex-start;
  }

  .e1lnr1vxb753 {
    padding: 6rem 3rem;
    max-width: 900px;
    margin: 0 auto;
  }

  .e1lnr1vxb753 h2 {
    font-size: 2rem;
    margin-bottom: 1.5rem;
  }

  .sutbyg1iyn7s {
    font-size: 1.125rem;
    line-height: 1.9;
    color: rgba(255,255,255,0.8);
  }

  .sutbyg1iyn7s h2, .sutbyg1iyn7s h3 {
    color: #fff;
    margin: 2.5rem 0 1rem;
  }

  .sutbyg1iyn7s p {
    margin-bottom: 1.5rem;
  }

  .sutbyg1iyn7s a {
    color: #ff8e53;
  }

  .agrazdqhfyas {
    background: #050505;
    padding: 4rem 3rem;
    text-align: center;
  }

  .rcif6klbynm0 {
    color: rgba(255,255,255,0.4);
    font-size: 0.875rem;
  }

  .sxjypss9micr {
    padding: 6rem 3rem;
    background: #111;
  }

  .qx57nj0nwdva {
    max-width: 900px;
    margin: 0 auto;
  }

  .sxjypss9micr h2 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 3rem;
    text-align: center;
  }

  .ihp0gpnzgect {
    background: #1a1a1a;
    border: 1px solid #222;
    padding: 1.5rem 2rem;
    margin-bottom: 1rem;
  }

  .hs8e0phpxdxi {
    font-size: 1.125rem;
    font-weight: 600;
    color: #fff;
    margin-bottom: 0.75rem;
  }

  .lazn4dj7800g {
    color: rgba(255,255,255,0.6);
    line-height: 1.7;
  }

  @media (max-width: 1024px) {
    .m9piw8as9alq h1 { font-size: 3rem; }
    .gm558juuwv97 { max-width: 70%; }
    .zymen4o3481w { flex-direction: column !important; min-height: auto; }
    .pgwo7ljdho3z { width: 100%; height: 50vh; }
    .q2n3n0ynjmaz { width: 100%; padding: 3rem 2rem; }
    .zymen4o3481w h2 { font-size: 2rem; }
  }

  @media (max-width: 768px) {
    .m9piw8as9alq h1 { font-size: 2.25rem; }
    .gm558juuwv97 { max-width: 100%; padding: 0 1.5rem; }
    .sa91gd6oqu9z { display: none; }
    .avjz7rgza5ry { padding: 1rem 1.5rem; }
    .gfnuodcsfxnz { margin-left: 0; margin-top: 1rem; display: block; }
  }
`

export default function FullWidthTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="z0eacr7ylggr">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="avjz7rgza5ry">
        <a href="/" className="c3hxxtweq9ud">
          {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '36px'}} /> : siteName}
        </a>
        <nav className="sa91gd6oqu9z">
          <a href="/">Home</a>
          {site.pages?.map((p, i) => (
            <a key={i} href={`/${p.slug}`}>{p.title}</a>
          ))}
          {site.redirect_link && (
            <a href={site.redirect_link} className="zutgfxj1qx28" style={{padding: '0.6rem 1.5rem', fontSize: '0.85rem'}}>
              {site.register_text || 'Sign Up'}
            </a>
          )}
        </nav>
      </header>

      <section className="m9piw8as9alq">
        {page.hero_image?.url && (
          <div className="wd6hmnn074is" style={{ backgroundImage: `url(${page.hero_image.url})` }} />
        )}
        <div className="kc9kao92mbas" />
        <div className="gm558juuwv97">
          {page.hero_badge && <span className="vcs2nebjk1qf">{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p>{page.hero_subtitle}</p>}
          <div>
            {page.cta_text && page.cta_link && (
              <a href={page.cta_link} className="zutgfxj1qx28">{page.cta_text}</a>
            )}
            {site.login_text && site.redirect_link && (
              <a href={site.redirect_link} className="zutgfxj1qx28 gfnuodcsfxnz">{site.login_text}</a>
            )}
          </div>
        </div>
      </section>

      {page.content && (
        <div className="e1lnr1vxb753">
          <div className="sutbyg1iyn7s" dangerouslySetInnerHTML={{ __html: page.content }} />
        </div>
      )}

      {page.sections?.map((section, index) => (
        <section key={section.id || index} className="zymen4o3481w">
          {section.image?.url ? (
            <div className="pgwo7ljdho3z" style={{ backgroundImage: `url(${section.image.url})` }} />
          ) : (
            <div className="pgwo7ljdho3z" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }} />
          )}
          <div className="q2n3n0ynjmaz">
            {section.heading && <h2>{section.heading}</h2>}
            {section.text && <div className="k0d1ex4vgwcb" dangerouslySetInnerHTML={{ __html: section.text }} />}
            {section.cta_text && section.cta_link && (
              <a href={section.cta_link} className="zutgfxj1qx28">{section.cta_text}</a>
            )}
          </div>
        </section>
      ))}

      {page.FAQ && page.FAQ.length > 0 && (
        <section className="sxjypss9micr">
          <div className="qx57nj0nwdva">
            {page.faq_title && <h2>{page.faq_title}</h2>}
            {page.FAQ.map((item, index) => (
              <div key={item.id || index} className="ihp0gpnzgect">
                <div className="hs8e0phpxdxi">{item.question}</div>
                <div className="lazn4dj7800g">{item.answer}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="agrazdqhfyas">
        <p className="rcif6klbynm0">
          {site.footer_text || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`}
        </p>
      </footer>
    </div>
  )
}
