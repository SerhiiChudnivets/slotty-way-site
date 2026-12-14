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
  .e76klzq8j1fc {
    font-family: 'Georgia', 'Times New Roman', serif;
    background: #fafafa;
    color: #333;
    min-height: 100vh;
  }

  .q864aks7aydg {
    background: #fff;
    border-bottom: 1px solid #eee;
    padding: 1rem 0;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .ziraqoqcu5rv {
    max-width: 700px;
    margin: 0 auto;
    padding: 0 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .l8sug0jow2mn {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.25rem;
    font-weight: 700;
    color: #1a1a1a;
    text-decoration: none;
  }

  .vrm15rrkf26e {
    display: flex;
    gap: 1.5rem;
  }

  .vrm15rrkf26e a {
    color: #666;
    text-decoration: none;
    font-size: 0.9rem;
    transition: color 0.3s;
  }

  .vrm15rrkf26e a:hover {
    color: #1a1a1a;
  }

  .rmao0lfleq23 {
    max-width: 700px;
    margin: 0 auto;
    padding: 3rem 1.5rem;
  }

  .k6feaf2jx1h2 {
    margin-bottom: 3rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid #eee;
  }

  .cw9cqc6ulrgu {
    display: inline-block;
    background: #f0f0f0;
    color: #666;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 1rem;
  }

  .rmao0lfleq23 h1 {
    font-size: 2.5rem;
    line-height: 1.2;
    color: #1a1a1a;
    margin-bottom: 1rem;
    font-weight: 400;
  }

  .mwcn3i8p36ug {
    font-size: 1.25rem;
    color: #666;
    line-height: 1.6;
    font-style: italic;
  }

  .dxvb8jr88leb {
    width: 100%;
    margin: 2rem 0;
    border-radius: 8px;
  }

  .lv9tsrl54gkz {
    font-size: 1.125rem;
    line-height: 1.9;
    color: #444;
  }

  .lv9tsrl54gkz h2 {
    font-size: 1.75rem;
    color: #1a1a1a;
    margin: 3rem 0 1.5rem;
    font-weight: 400;
  }

  .lv9tsrl54gkz h3 {
    font-size: 1.375rem;
    color: #1a1a1a;
    margin: 2.5rem 0 1rem;
    font-weight: 600;
  }

  .lv9tsrl54gkz p {
    margin-bottom: 1.75rem;
  }

  .lv9tsrl54gkz a {
    color: #0066cc;
    text-decoration: underline;
  }

  .lv9tsrl54gkz blockquote {
    border-left: 3px solid #ddd;
    padding-left: 1.5rem;
    margin: 2rem 0;
    font-style: italic;
    color: #666;
  }

  .lv9tsrl54gkz ul, .lv9tsrl54gkz ol {
    margin: 1.5rem 0;
    padding-left: 1.5rem;
  }

  .lv9tsrl54gkz li {
    margin-bottom: 0.75rem;
  }

  .lv9tsrl54gkz img {
    max-width: 100%;
    border-radius: 8px;
    margin: 2rem 0;
  }

  .i72pox2l5tr3 {
    margin: 3rem 0;
    padding: 2rem;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  }

  .i72pox2l5tr3 h2 {
    font-size: 1.5rem;
    color: #1a1a1a;
    margin-bottom: 1rem;
    font-weight: 600;
    font-family: 'Space Grotesk', sans-serif;
  }

  .b7zfjetbc7u0 {
    color: #555;
    line-height: 1.8;
  }

  .i72pox2l5tr3 img {
    width: 100%;
    border-radius: 8px;
    margin-top: 1.5rem;
  }

  .g7fm9u62m8m6 {
    display: inline-block;
    background: #1a1a1a;
    color: #fff;
    padding: 0.75rem 1.5rem;
    border-radius: 6px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.9rem;
    text-decoration: none;
    margin-top: 1rem;
    transition: background 0.3s;
  }

  .g7fm9u62m8m6:hover {
    background: #333;
  }

  .gqyy7b0jml1b {
    background: #fff;
    border-top: 1px solid #eee;
    padding: 2rem;
    text-align: center;
    color: #999;
    font-size: 0.875rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .k8fdo45lhpfu {
    margin: 3rem 0;
  }

  .k8fdo45lhpfu h2 {
    font-size: 1.75rem;
    color: #1a1a1a;
    margin-bottom: 1.5rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .vzceg60abuqt {
    padding: 1.5rem 0;
    border-bottom: 1px solid #eee;
  }

  .rbl547foi86h {
    font-size: 1.125rem;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 0.5rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .oew3l9t2wivj {
    color: #555;
    line-height: 1.7;
  }

  @media (max-width: 768px) {
    .rmao0lfleq23 h1 { font-size: 1.75rem; }
    .lv9tsrl54gkz { font-size: 1rem; }
    .vrm15rrkf26e { display: none; }
  }
`

export default function BlogTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="e76klzq8j1fc">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="q864aks7aydg">
        <div className="ziraqoqcu5rv">
          <a href="/" className="l8sug0jow2mn">
            {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '32px'}} /> : siteName}
          </a>
          <nav className="vrm15rrkf26e">
            <a href="/">Home</a>
            {site.pages?.map((p, i) => (
              <a key={i} href={`/${p.slug}`}>{p.title}</a>
            ))}
          </nav>
        </div>
      </header>

      <article className="rmao0lfleq23">
        <header className="k6feaf2jx1h2">
          {page.hero_badge && <span className="cw9cqc6ulrgu">{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p className="mwcn3i8p36ug">{page.hero_subtitle}</p>}
        </header>

        {page.hero_image?.url && (
          <img src={page.hero_image.url} alt={getMediaAlt(page.hero_image, page.title)} className="dxvb8jr88leb" />
        )}

        {page.content && (
          <div className="lv9tsrl54gkz" dangerouslySetInnerHTML={{ __html: page.content }} />
        )}

        {page.sections?.map((section, index) => (
          <div key={section.id || index} className="i72pox2l5tr3">
            {section.heading && <h2>{section.heading}</h2>}
            {section.text && <div className="b7zfjetbc7u0" dangerouslySetInnerHTML={{ __html: section.text }} />}
            {section.image?.url && <img src={section.image.url} alt={getMediaAlt(section.image, section.heading || '')} />}
            {section.cta_text && section.cta_link && (
              <a href={section.cta_link} className="g7fm9u62m8m6">{section.cta_text}</a>
            )}
          </div>
        ))}

        {page.cta_text && page.cta_link && (
          <div style={{textAlign: 'center', marginTop: '3rem'}}>
            <a href={page.cta_link} className="g7fm9u62m8m6">{page.cta_text}</a>
          </div>
        )}
        {page.FAQ && page.FAQ.length > 0 && (
          <div className="k8fdo45lhpfu">
            {page.faq_title && <h2>{page.faq_title}</h2>}
            {page.FAQ.map((item, index) => (
              <div key={item.id || index} className="vzceg60abuqt">
                <div className="rbl547foi86h">{item.question}</div>
                <div className="oew3l9t2wivj">{item.answer}</div>
              </div>
            ))}
          </div>
        )}
      </article>

      <footer className="gqyy7b0jml1b">
        {site.footer_text || `© ${new Date().getFullYear()} ${siteName}`}
      </footer>
    </div>
  )
}
