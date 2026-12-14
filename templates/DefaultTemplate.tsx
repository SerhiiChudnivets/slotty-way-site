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
  .tmm5q0uoz8q9 {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #1a1a2e;
    color: #f5f5f5;
    min-height: 100vh;
  }

  .nik0uuogzu6m {
    background: rgba(26, 26, 46, 0.95);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid #2a2a4a;
    padding: 1rem 0;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .jc1i1of7u9uq {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .fkab1u6hd9pm {
    font-size: 1.5rem;
    font-weight: 700;
    color: #ffd700;
    text-decoration: none;
  }

  .dptve26uwdrt {
    display: flex;
    gap: 1.5rem;
  }

  .dptve26uwdrt a {
    color: #a0a0a0;
    text-decoration: none;
    transition: color 0.3s;
  }

  .dptve26uwdrt a:hover {
    color: #ffd700;
  }

  .qbdwfgbac7y2 {
    padding: 4rem 1rem;
    text-align: center;
    background: linear-gradient(180deg, #2a2a4a 0%, #1a1a2e 100%);
    position: relative;
  }

  .rvkan6y09gv9 {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    opacity: 0.2;
  }

  .wp2hg2pmsjku {
    position: relative;
    max-width: 800px;
    margin: 0 auto;
  }

  .qbdwfgbac7y2 h1 {
    font-size: 3rem;
    color: #ffd700;
    margin-bottom: 1rem;
  }

  .qbdwfgbac7y2 p {
    font-size: 1.25rem;
    color: #a0a0a0;
    margin-bottom: 2rem;
  }

  .h3p4o1x8vg7k {
    display: inline-block;
    background: #ffd700;
    color: #1a1a2e;
    padding: 0.75rem 2rem;
    border-radius: 8px;
    font-weight: 600;
    text-decoration: none;
    transition: transform 0.3s, opacity 0.3s;
  }

  .h3p4o1x8vg7k:hover {
    transform: translateY(-2px);
    opacity: 0.9;
  }

  .bapj9ebf22yx {
    max-width: 900px;
    margin: 0 auto;
    padding: 3rem 1rem;
  }

  .bapj9ebf22yx h1, .bapj9ebf22yx h2, .bapj9ebf22yx h3 {
    color: #ffd700;
    margin: 2rem 0 1rem;
  }

  .bapj9ebf22yx p {
    color: #c0c0c0;
    line-height: 1.8;
    margin-bottom: 1.5rem;
  }

  .bapj9ebf22yx a {
    color: #ffd700;
  }

  .ek75mp8gatxc {
    padding: 3rem 1rem;
    max-width: 1200px;
    margin: 0 auto;
  }

  .txpoa9zfo1fr {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3rem;
    align-items: center;
  }

  .txpoa9zfo1fr.tc6bdb2emx8d {
    direction: rtl;
  }

  .txpoa9zfo1fr.tc6bdb2emx8d > * {
    direction: ltr;
  }

  .ek75mp8gatxc h2 {
    font-size: 2rem;
    color: #ffd700;
    margin-bottom: 1rem;
  }

  .ek75mp8gatxc p {
    color: #a0a0a0;
    line-height: 1.8;
  }

  .ek75mp8gatxc img {
    width: 100%;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.3);
  }

  .tu7ufkbcdhbj {
    background: #0f0f1a;
    border-top: 1px solid #2a2a4a;
    padding: 2rem 1rem;
    text-align: center;
    color: #606060;
  }

  .leai6151ph2t {
    max-width: 900px;
    margin: 0 auto;
    padding: 3rem 1rem;
  }

  .leai6151ph2t h2 {
    font-size: 2rem;
    color: #ffd700;
    margin-bottom: 2rem;
    text-align: center;
  }

  .hqu3d528ew9z {
    background: #1e1e3a;
    border: 1px solid #2a2a4a;
    border-radius: 8px;
    margin-bottom: 1rem;
    padding: 1.25rem 1.5rem;
  }

  .lt3cdjvzhwkw {
    font-size: 1.125rem;
    font-weight: 600;
    color: #ffd700;
    margin-bottom: 0.75rem;
  }

  .s3ku5gv7y07z {
    color: #a0a0a0;
    line-height: 1.7;
  }

  @media (max-width: 768px) {
    .qbdwfgbac7y2 h1 { font-size: 2rem; }
    .txpoa9zfo1fr { grid-template-columns: 1fr; }
    .dptve26uwdrt { display: none; }
  }
`

export default function DefaultTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="tmm5q0uoz8q9">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="nik0uuogzu6m">
        <div className="jc1i1of7u9uq">
          <a href="/" className="fkab1u6hd9pm">
            {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '40px'}} /> : siteName}
          </a>
          <nav className="dptve26uwdrt">
            <a href="/">Home</a>
            {site.pages?.map((p, i) => (
              <a key={i} href={`/${p.slug}`}>{p.title}</a>
            ))}
          </nav>
        </div>
      </header>

      <section className="qbdwfgbac7y2">
        {page.hero_image?.url && (
          <div className="rvkan6y09gv9" style={{ backgroundImage: `url(${page.hero_image.url})` }} />
        )}
        <div className="wp2hg2pmsjku">
          {page.hero_badge && <span style={{background: 'rgba(255,215,0,0.2)', color: '#ffd700', padding: '0.25rem 1rem', borderRadius: '20px', fontSize: '0.875rem'}}>{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p>{page.hero_subtitle}</p>}
          {page.cta_text && page.cta_link && (
            <a href={page.cta_link} className="h3p4o1x8vg7k">{page.cta_text}</a>
          )}
        </div>
      </section>

      {page.content && (
        <div className="bapj9ebf22yx" dangerouslySetInnerHTML={{ __html: page.content }} />
      )}

      {page.sections?.map((section, index) => (
        <section key={section.id || index} className="ek75mp8gatxc">
          <div className={`txpoa9zfo1fr ${section.layout === 'text-right' ? 'tc6bdb2emx8d' : ''}`}>
            <div>
              {section.heading && <h2>{section.heading}</h2>}
              {section.text && <div dangerouslySetInnerHTML={{ __html: section.text }} />}
              {section.cta_text && section.cta_link && (
                <a href={section.cta_link} className="h3p4o1x8vg7k" style={{marginTop: '1rem'}}>{section.cta_text}</a>
              )}
            </div>
            {section.image?.url && (
              <div>
                <img src={section.image.url} alt={getMediaAlt(section.image, section.heading || '')} />
              </div>
            )}
          </div>
        </section>
      ))}

      {page.FAQ && page.FAQ.length > 0 && (
        <div className="leai6151ph2t">
          {page.faq_title && <h2>{page.faq_title}</h2>}
          {page.FAQ.map((item, index) => (
            <div key={item.id || index} className="hqu3d528ew9z">
              <div className="lt3cdjvzhwkw">{item.question}</div>
              <div className="s3ku5gv7y07z">{item.answer}</div>
            </div>
          ))}
        </div>
      )}

      <footer className="tu7ufkbcdhbj">
        {site.footer_text || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`}
      </footer>
    </div>
  )
}
