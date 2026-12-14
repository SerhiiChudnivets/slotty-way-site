import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import { renderSeoMarkup } from './seoMarkup'

/**
 * Внутрішні посилання в контенті (поле content з Постмаксу) → просте <a href="/шлях/">текст</a>.
 * Внутрішнє = відносний шлях ("/games/", "#anchor") або повний URL на домен сайту
 * ("https://site.com/games/" → "/games/"). Прибираються target, rel, class та інші атрибути.
 * Посилання на інші сайти лишаються без змін.
 */
function cleanInternalLinks(html: string, siteUrl?: string): string {
  if (!html || !/<a\b/i.test(html)) return html
  const host = String(siteUrl || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/[/?#].*$/, '')
    .toLowerCase()

  return html.replace(/<a\b([^>]*)>/gi, (tag, attrs: string) => {
    const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)
    if (!hrefMatch) return tag
    const href = (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '').trim()

    let path: string | null = null
    if (/^\/(?!\/)/.test(href) || href.startsWith('#')) {
      path = href
    } else if (host) {
      const abs = href.match(/^(?:https?:)?\/\/([^/?#]+)(.*)$/i)
      const linkHost = abs ? abs[1].toLowerCase().replace(/^www\./, '').replace(/:\d+$/, '') : ''
      if (abs && linkHost === host) path = abs[2] || '/'
    }
    if (path === null) return tag // посилання на інший сайт — без змін
    if (!path.startsWith('/') && !path.startsWith('#')) path = `/${path}`
    return `<a href="${path.replace(/"/g, '&quot;')}">`
  })
}

/**
 * Ділить HTML-контент (поле content з Постмаксу) на <section> по H2:
 * кожен H2 верхнього рівня + усе до наступного H2 → <section>. Контент до першого H2 лишається як є.
 * H2, вкладені в інші блоки, не чіпаються. <section> без стилів — візуально нічого не змінюється.
 */
const H2_SECTION_VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
])

function wrapH2Sections(html: string): string {
  if (!html || !/<h2[\s>]/i.test(html)) return html

  // Позиції H2, що стоять на верхньому рівні контенту (глибина вкладеності 0)
  const splitPoints: number[] = []
  const tagRegex = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g
  let depth = 0
  let match: RegExpExecArray | null

  while ((match = tagRegex.exec(html)) !== null) {
    if (match[0].startsWith('<!--')) continue
    const isClosing = match[1] === '/'
    const tag = match[2].toLowerCase()
    const selfClosing = match[3] === '/' || H2_SECTION_VOID_TAGS.has(tag)

    if (isClosing) {
      depth = Math.max(0, depth - 1)
    } else {
      if (tag === 'h2' && depth === 0) splitPoints.push(match.index)
      if (!selfClosing) depth += 1
    }
  }

  if (splitPoints.length === 0) return html

  let result = html.slice(0, splitPoints[0])
  splitPoints.forEach((start, i) => {
    const end = i + 1 < splitPoints.length ? splitPoints[i + 1] : html.length
    result += `<section>${html.slice(start, end)}</section>`
  })
  return result
}


interface MediaFile {
  id?: number
  name?: string
  url?: string
  alt?: string
  alternativeText?: string
  formats?: any
}

interface Slot {
  id?: number
  Name?: string
  name?: string
  logo?: MediaFile | MediaFile[] | string
  logo_alt?: string
  link?: string
}

interface Bonus {
  id?: number
  Name?: string
  name?: string
  logo?: MediaFile | MediaFile[] | string
  logo_alt?: string
  link?: string
}

interface SubmenuItem {
  id?: number
  label: string
  url?: string
  link?: string
  open_in_new_tab?: boolean
  openInNewTab?: boolean
}

interface MenuItem {
  id?: number
  label: string
  url?: string
  link?: string
  open_in_new_tab?: boolean
  openInNewTab?: boolean
  submenu?: SubmenuItem[]
}

interface FooterImage {
  id?: number
  link?: string
  alt?: string
  image_alt?: string
  image?: string | MediaFile | MediaFile[] | null
}

interface PageData {
  title: string
  slug: string
  content?: string
  seo_title?: string
  seoTitle?: string
  seo_description?: string
  seoDescription?: string
  html_head?: string
  htmlHead?: string
  htmlhead?: string
  breadcrumbs?: boolean
  home_name?: string
  hero_title?: string
  heroTitle?: string
  hero_subtitle?: string
  heroSubtitle?: string
  hero_badge?: string
  heroBadge?: string
  heroImage?: string | MediaFile | MediaFile[] | null
  hero_image?: string | MediaFile | MediaFile[] | null
  cta_text?: string
  ctaText?: string
  cta_link?: string
  tagline?: string
  faq_title?: string
  faqTitle?: string
  faq?: { id?: number; question: string; answer: string }[]
  FAQ?: { id?: number; question: string; answer: string }[]
  Slots?: Slot[]
  slots?: Slot[]
  Bonuses?: Bonus[]
  bonuses?: Bonus[]
  sections?: any[]
  template?: string
  [key: string]: any
}

interface SiteData {
  name: string
  url: string
  site_name?: string
  accent_color?: string
  footer_text?: string
  allow_indexing?: boolean
  logo?: any
  login_text?: string
  register_text?: string
  redirect_link?: string
  pages?: PageData[]
  header_menu?: MenuItem[]
  footer_menu?: MenuItem[]
  hero_title?: string
  hero_subtitle?: string
  hero_badge?: string
  heroBadge?: string
  cta_text?: string
  ctaText?: string
  tagline?: string
  features_list?: string
  popup_text?: string
  popupText?: string
  faq_title?: string
  faqTitle?: string
  slots_title?: string
  bonus_title?: string
  get_bonus_btn_text?: string
  main_background?: string
  secondary_background?: string
  button_background?: string
  button_text?: string
  button_text_color?: string
  text_color?: string
  color_highlight_text?: string
  color_main_btn_text?: string
  Slots?: Slot[]
  slots?: Slot[]
  Bonuses?: Bonus[]
  bonuses?: Bonus[]
  main_background_img?: any
  popup_logo?: any
  footer_images?: FooterImage[]
  footerImages?: FooterImage[]
  faq_schema?: boolean
  breadcrumbs?: boolean
  home_name?: string
  html_head?: string
  htmlHead?: string
  htmlhead?: string
  seo_title?: string
  seoTitle?: string
  seo_description?: string
  seoDescription?: string
  content?: string
  heroTitle?: string
  heroSubtitle?: string
  heroImage?: string | MediaFile | MediaFile[] | null
  hero_image?: string | MediaFile | MediaFile[] | null
  cta_background?: string
  [key: string]: any
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
  
  * { margin: 0; padding: 0; box-sizing: border-box; }
  
  html, body { width: 100%; }

  body {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--background);
    color: var(--foreground);
    line-height: 1.6;
  }

  .jgpd94zrkdy8 { max-width: 1200px; margin: 0 auto; padding: 0 1rem; }

  header {
    position: sticky; top: 0; z-index: 50;
    background: var(--secondary); backdrop-filter: blur(12px);
  }

  .nqfy06fmtxch {
    display: flex; align-items: center; justify-content: space-between; padding: 1rem 0;
  }
  
  .thg3phiv4c4s { display: flex; align-items: center; gap: 0.5rem; }
  .vroih9ahmzra { width: 100%; height: 45px; }

  .b6wqruuftidr { font-size: 1.5rem; font-weight: 700; color: var(--button-bg); }

  .mo18wincxiyz { display: flex; gap: 0.75rem; }

  .w381yadkexzv,
  .pyfr1ju4utq8 {
    display: none;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: transparent;
    color: var(--foreground);
    cursor: pointer;
  }

  .gcjfsps7iwou {
    padding: 0.5rem 1.5rem; font-weight: 600; border-radius: calc(var(--radius) * 1);
    cursor: pointer; transition: all 0.3s; border: none; font-size: 0.95rem;
  }

  .tlngn7c0e92z {
    background: transparent; border: 1px solid var(--primary); color: var(--primary);
  }
  .tlngn7c0e92z:hover { background: var(--primary); color: var(--primary-foreground); }

  .mxkefosta2o0 { background: var(--button-bg); color: var(--button-text-color); }
  .mxkefosta2o0:hover { opacity: 0.9; }

  .kl1ws7hflv1f { padding: 1rem 2rem; font-size: 1.125rem; }

  .at8kehj0f1vo li { list-style-type: none; }

  .at8kehj0f1vo {
    display: flex; align-items: center; justify-content: center; gap: 2rem;
    overflow-x: auto; color: var(--primary);
  }

  .rumt78cymhix { position: relative; }

  .mdez9yu03j7h {
    color: var(--muted-foreground); text-decoration: none; font-weight: 500;
    white-space: nowrap; transition: color 0.3s; display: flex; align-items: center; gap: 0.25rem;
  }
  .mdez9yu03j7h:hover { color: var(--primary); }

  .zno7qct207yq { font-size: 10px; transition: transform 0.3s; }
  .rumt78cymhix:hover .zno7qct207yq { transform: rotate(180deg); }

  .yryv0orlym8e {
    position: absolute; top: 100%; left: 0; background: var(--secondary);
    border: 1px solid var(--border); border-radius: 8px; padding: 0.5rem 0;
    min-width: 200px; z-index: 1000; opacity: 0; visibility: hidden;
    transform: translateY(-10px); transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }

  .rumt78cymhix:hover .yryv0orlym8e { opacity: 1; visibility: visible; transform: translateY(0); }

  .yryv0orlym8e a {
    display: block; color: var(--muted-foreground); text-decoration: none;
    padding: 0.5rem 1rem; transition: all 0.3s; white-space: nowrap;
  }
  .yryv0orlym8e a:hover { background: var(--accent); color: var(--primary); }

  footer .at8kehj0f1vo { padding: 1rem 0; font-size: 0.875rem; }
  footer .mdez9yu03j7h { font-size: 0.875rem; }

  .yrz4csol7tkc {
    background: var(--background);
    color: var(--foreground);
    padding: 1rem 0 0;
  }

  .l6e5b4pc99pf {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    color: var(--foreground);
    font-size: 0.95rem;
    font-weight: 500;
  }

  .l6e5b4pc99pf a {
    color: var(--primary);
    text-decoration: none;
    transition: color 0.2s ease;
  }

  .l6e5b4pc99pf a:hover {
    color: color-mix(in srgb, var(--primary) 82%, #000);
  }

  .aiclsopeybau,
  .hh08wbc0d3nn {
    color: var(--foreground);
  }

  .gf2t35pg7vm5 {
    position: relative; width: 100%; height: auto; overflow: hidden;
    padding: 5rem; background-size: cover; background-position: center center;
  }

  .xqa5vx2h5z79 { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .xx22hz0y1oyd { position: absolute; inset: 0; }
  .uffjqndq2en0 {
    position: absolute; background: linear-gradient(180deg, rgba(25, 25, 25, 0.00) 0%, #191919 100%);
    height: 30px; width: 100%; bottom: -1px; left: 0; z-index: 1;
  }

  .xxcbp53situa {
    background: rgba(0, 0, 0, 0.75); padding: 1.5rem; border-radius: 1rem; margin-bottom: 1rem;
  }

  .p5ltb43wwdsh {
    position: relative; height: 100%; display: flex; flex-direction: column;
    justify-content: center; max-width: 40rem;
  }

  .td1c1okoaypp {
    display: inline-block; background: rgba(0, 0, 0, 0.8);
    color: var(--primary); padding: 0.25rem 1rem; border-radius: 9999px;
    font-size: 0.875rem; font-weight: 600; margin-bottom: 1rem; width: fit-content;
  }

  .wdl7888b1tex {
    font-size: 3.5rem; font-weight: 700; color: var(--primary); margin-bottom: 1rem; line-height: 1.1;
  }

  .momrugsomqoq { font-size: 1.25rem; color: var(--primary); margin-bottom: 0.5rem; }
  .gayc5k5zidco { color: var(--muted-foreground); margin-bottom: 2rem; }

  .yda7m724aisr { background: var(--cta-bg); box-shadow: 0 0 30px hsla(var(--button-bg), 0.4); }
  .ogt5sa4bo6n8 .gsdj66txonus { background: var(--cta-bg); }
  .gsdj66txonus { color: var(--color-main-btn); box-shadow: 0 0 10px var(--primary); }

  .mychxe3anopk { padding: 2rem 0 4rem; background: var(--background); }

  .rlcgdmtbldtn {
    width: 100%; height: 100%; display: flex; flex-direction: column;
    align-items: center; justify-content: center; padding: 1rem; gap: 1rem; text-align: center;
  }
  .oyvm5g48k08g { background: transparent; box-shadow: none; font-size: 2.5rem; line-height: 1; padding: 0; }

  .okzrnktoy652 {
    line-height: 1.25;
    text-align: center; font-size: 2rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem;
  }

  .cyjmmzbpdnm1 { position: relative; }

  .lkt4l48ufhcr {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 10;
    background: var(--card); border: 1px solid var(--border); border-radius: 50%;
    padding: 0.5rem; cursor: pointer; transition: all 0.3s;
  }
  .lkt4l48ufhcr:hover { background: var(--secondary); }
  .lkt4l48ufhcr:disabled { opacity: 0.3; cursor: not-allowed; }
  .uo0xtkb0bwi4 { left: -1rem; }
  .xgu7xu214h91 { right: -1rem; }

  .f8frbfkxtb70 {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; padding: 0 2rem;
  }

  .ap9kfwdkfrfm {
    position: relative; border-radius: 0.75rem; overflow: hidden; cursor: pointer; transition: transform 0.3s;
  }
  .ap9kfwdkfrfm:hover { transform: scale(1.05); }
  .xf3zn4yyv2fn { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; }

  .xaq3v8fs4zfo {
    position: absolute; inset: 0; background: rgba(0, 0, 0, 0.7);
    opacity: 0; transition: opacity 0.3s; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 0.75rem;
  }
  .ap9kfwdkfrfm:hover .xaq3v8fs4zfo { opacity: 1; }
  .wrap50yniblh { color: #fff; font-weight: 700; font-size: 1.125rem; }

  .d4usnrz7lu2i { padding: 2rem 0 4rem; background: var(--secondary); }
  .rotdhozy576h {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; padding: 0 2rem;
  }

  .i2w20j8w8igk {
    display: flex; flex-direction: column; height: 100%; border-radius: 0.75rem; overflow: hidden;
    border: 1px solid var(--border); transition: all 0.3s; background: var(--background);
  }
  .i2w20j8w8igk img { max-width: 100%; max-height: 80px; object-fit: cover; }
  .i2w20j8w8igk:hover { border-color: var(--primary); box-shadow: 0 0 20px hsla(var(--primary), 0.2); }

  .ljb0dbg5lc70 {
    height: 6rem; display: flex; align-items: center; justify-content: center; background: #00000070;
  }

  .fv6aftrzgg5k { width: 3rem; height: 3rem; color: white; }

  .jo17flneep0x {
    padding: 1rem; display: flex; flex-direction: column; flex: 1; text-align: center;
    background: var(--background); border-radius: 0 0 0.75rem 0.75rem;
  }

  .nehw472rzmez { color: var(--primary); font-weight: 700; font-size: 1.125rem; margin-bottom: 0.25rem; }
  .jo17flneep0x .gcjfsps7iwou { margin-top: auto; border-radius: 0.5rem; }

  .jztj4tzov142 { padding: 2rem 0; background: var(--background); }

  .f3uiul6wjb4d {
    max-width: none; margin: 0 auto; padding: 0 2rem; color: var(--foreground); line-height: 1.5; font-size: 1rem;
  }

  .f3uiul6wjb4d h1, .f3uiul6wjb4d h2, .f3uiul6wjb4d h3, .f3uiul6wjb4d h4 {
    line-height: 1.25;
    color: var(--primary); margin: 1.5rem 0 0.75rem; font-weight: 700; text-align: center;
  }
  .f3uiul6wjb4d h1 { font-size: 2.5rem; }
  .f3uiul6wjb4d h2 { font-size: 2rem; }
  .f3uiul6wjb4d h3 { font-size: 1.5rem; }

  .f3uiul6wjb4d p {
    margin-bottom: 1rem; color: var(--muted-foreground); line-height: 1.5;
    font-size: 1rem; font-weight: 200;
  }

  .f3uiul6wjb4d a { color: var(--button-bg); text-decoration: underline; }
  .f3uiul6wjb4d a:hover { opacity: 0.8; }
  /* Внутрішня перелінковка — кольором заголовків */
  .f3uiul6wjb4d a[href^="/"], .f3uiul6wjb4d a[href^="#"] { color: var(--primary); }

  .f3uiul6wjb4d img {
    display: block;
    max-width: 100%;
    height: auto;
    object-fit: contain;
    border-radius: 0.5rem;
  }

  .f3uiul6wjb4d ul, .f3uiul6wjb4d ol {
    margin: 1rem 0; padding-left: 1.25rem; color: var(--muted-foreground);
  }

  .f3uiul6wjb4d table {
    width: 100%; border-collapse: separate; border-spacing: 0; margin: 1rem 0;
    background: var(--background); border-radius: 10px; overflow: hidden;
  }
  .f3uiul6wjb4d thead th {
    background: var(--secondary); color: var(--primary); text-align: left;
    font-weight: 700; font-size: 1rem; line-height: 1.4; padding: 1rem;
  }
  .f3uiul6wjb4d tbody td {
    color: var(--muted-foreground); font-size: 1.05rem; line-height: 1.45;
    padding: 0.95rem 1rem; vertical-align: top; transition: background-color 0.2s ease;
  }
  .f3uiul6wjb4d thead tr { border-bottom: 1px solid var(--border); }
  .f3uiul6wjb4d tbody tr:not(:last-child) td { border-bottom: 1px solid var(--border); }
  .f3uiul6wjb4d tbody tr:hover td {
    background: var(--secondary); box-shadow: inset 0 0 0 9999px rgba(255, 255, 255, 0.06);
    color: var(--foreground);
  }

  .f3uiul6wjb4d li { margin-bottom: 0.25rem; }

  .f3uiul6wjb4d blockquote {
    border-left: 4px solid var(--primary); padding-left: 1.5rem;
    margin: 1.5rem 0; font-style: italic; color: var(--muted-foreground);
  }

  .vxcs01r99luy { padding: 0 0 4rem 0; background: var(--background); }
  .vxcs01r99luy .f3uiul6wjb4d { line-height: unset; }
  .xid7yrky5tfs { line-height: 1.25; font-size: 2rem; font-weight: 700; color: var(--primary); text-align: center; }
  .hx58vjzs2vpe { display: flex; flex-direction: column; gap: 1.5rem; }

  .nrzxi1xgafhe {
    background: var(--card); border-radius: 1.75rem; padding: 1rem; cursor: pointer;
    box-shadow: 0 0 5px var(--primary); transition: all 0.3s ease;
  }

  .kkm1e5kqbhmi {
    font-size: 1.125rem; font-weight: 700; color: var(--primary);
    display: flex; justify-content: space-between; align-items: center;
    cursor: pointer; transition: background 0.3s ease;
  }
  .kkm1e5kqbhmi:hover { background-color: var(--secondary); }

  .gtjcf2iwur1z {
    padding: 0; color: var(--muted-foreground); line-height: 1.6;
    height: 0; overflow: hidden; opacity: 0;
    transition: height 0.3s ease-out, opacity 0.3s ease-out; max-height: 1000px;
  }
  .gtjcf2iwur1z.gr1cqnd9sc1l { height: auto; opacity: 1; }

  .hsd38fxyua7r { display: flex; margin-left: 1rem; transition: transform 0.3s ease; }
  .hsd38fxyua7r svg { transition: transform 0.3s ease; }
  .hsd38fxyua7r.gr1cqnd9sc1l { transform: rotate(180deg); }

  footer {
    background: var(--secondary); border-top: 1px solid var(--border); padding: 2rem 0 7rem 0;
  }

  .kqkowa4abibv { display: flex; flex-direction: column; gap: 1.5rem; }

  .ko1ye9gmlk1r {
    display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1.5rem;
  }

  .xjhquflpty8u { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; }
  .wkk6dw1c5awk { display: flex; align-items: center; gap: 0.5rem; color: var(--muted-foreground); font-size: 0.875rem; }

  .z5mjnmkhb5ob { display: flex; align-items: center; line-height: 0; transition: opacity 0.2s ease; }
  .z5mjnmkhb5ob:hover { opacity: 0.8; }
  .dtzgon07ayov { display: block; max-width: 160px; max-height: 42px; object-fit: contain; }

  .hyfssm49b5op {
    display: flex; align-items: center; justify-content: center; width: 2.5rem; height: 2.5rem;
    border-radius: 50%; border: 2px solid hsl(0 84% 60%); color: hsl(0 84% 60%);
    font-weight: 700; font-size: 0.875rem;
  }

  .bu876jbv55ft { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; }

  .ct2y0oj6om3c {
    color: var(--muted-foreground); text-decoration: none; font-size: 0.875rem; transition: color 0.3s;
  }
  .ct2y0oj6om3c:hover { color: var(--primary); }

  .ix4oiucb2760 { position: relative; list-style-type: none; }

  .i65ix5vjglfw {
    position: absolute; top: 100%; left: 0; background: var(--secondary);
    border-radius: 8px; padding: 0.5rem 0; min-width: 160px; z-index: 1000;
    opacity: 0; visibility: hidden; transform: translateY(-10px); transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }
  .ix4oiucb2760:hover .i65ix5vjglfw { opacity: 1; visibility: visible; transform: translateY(0); }

  .i65ix5vjglfw a {
    display: block; color: var(--muted-foreground); text-decoration: none;
    padding: 0.5rem 1rem; transition: all 0.3s; white-space: nowrap;
  }
  .i65ix5vjglfw a:hover { background: var(--accent); color: var(--primary); }

  .sco4ba19a5yz { padding-top: 1.5rem; border-top: 1px solid var(--border); text-align: center; }
  .wne84c7xt6z1 { color: var(--muted-foreground); font-size: 0.875rem; }

  .ogt5sa4bo6n8 {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 50;
    background: var(--card); border-top: 1px solid hsla(var(--primary), 0.3);
    box-shadow: 0 -2px 15px var(--primary); animation: slideUp 0.3s ease-out;
  }
  .ogt5sa4bo6n8.olo0meywrhyx { display: none; }

  @keyframes slideUp {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }

  .tec8wf0fo2hm {
    display: flex; align-items: center; justify-content: space-between; padding: 1rem; gap: 1rem;
  }

  .y7mvybdplybt {
    font-size: 1.125rem; font-weight: 700; color: var(--primary); flex: 1; text-align: center;
  }

  .lmsinyy7trw3 { display: flex; align-items: center; gap: 0.5rem; }

  .i4rcsqf3wuqg {
    padding: 0.25rem; color: var(--muted-foreground); background: transparent;
    border: none; cursor: pointer; transition: color 0.3s;
  }
  .i4rcsqf3wuqg:hover { color: var(--foreground); }

  /* Tablets: slots 2 per row instead of 3+1 */
  @media (max-width: 1100px) {
    .f8frbfkxtb70 { grid-template-columns: repeat(2, 1fr); }
  }

  /* Mobile: side paddings halved */
  @media (max-width: 768px) {
    .jgpd94zrkdy8 { padding: 0 0.5rem; }
    .f8frbfkxtb70, .rotdhozy576h, .f3uiul6wjb4d { padding: 0 1rem; }
    .xxcbp53situa { padding: 1.5rem 0.75rem; }
    .uo0xtkb0bwi4 { left: -0.5rem; }
    .xgu7xu214h91 { right: -0.5rem; }
    .lkt4l48ufhcr { display: none; } /* cards stack, all shown */
  }

  /* Desktop: show only the current slider window */
  @media (min-width: 769px) {
    .y2qqr1g4oc3a { display: none !important; }
  }

  @media (max-width: 768px) {
    html, body { overflow-x: hidden; }
    header {
      position: fixed; top: 0; left: 0; right: 0;
      backdrop-filter: none; z-index: 6000;
    }
    header + * { margin-top: 150px; }
    .nqfy06fmtxch {
      position: relative; flex-direction: column; justify-content: center;
      gap: 0.75rem; padding: 1rem 3.25rem 1rem;
    }
    .nqfy06fmtxch .thg3phiv4c4s { justify-content: center; }
    .mo18wincxiyz { justify-content: center; flex-wrap: wrap; order: 2; }
    .w381yadkexzv {
      display: flex; position: absolute; top: 1rem; right: 0; z-index: 1001;
    }
    .rmxs65qu9u4m {
      position: fixed; top: 0; right: -100%; bottom: 0;
      width: min(82vw, 320px); height: 100vh; min-height: 100dvh; max-height: 100dvh;
      padding: 4.5rem 1.25rem 1.25rem;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
      border-left: 1px solid var(--border);
      box-shadow: -18px 0 40px rgba(0, 0, 0, 0.35);
      transition: right 0.25s ease; z-index: 5000; isolation: isolate; overflow-y: auto;
    }
    .rmxs65qu9u4m::before {
      content: ''; position: absolute; inset: 0;
      background: color-mix(in srgb, var(--secondary) 92%, #000); z-index: -1;
    }
    .rmxs65qu9u4m.gr1cqnd9sc1l { right: 0; }
    .pyfr1ju4utq8 { display: flex; position: absolute; top: 1rem; right: 1rem; }
    .at8kehj0f1vo {
      flex-direction: column; align-items: flex-start; justify-content: flex-start;
      gap: 1rem; overflow: visible; position: relative; z-index: 1;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
    }
    .rumt78cymhix { width: 100%; }
    .mdez9yu03j7h { width: 100%; font-size: 1.05rem; }
    .yryv0orlym8e {
      position: static; min-width: 0; margin-top: 0.5rem; padding: 0 0 0 1rem;
      background: transparent; border: 0; border-radius: 0; box-shadow: none;
      opacity: 1; visibility: visible; transform: none;
    }
    .wdl7888b1tex { font-size: 2.5rem; }
    .gf2t35pg7vm5 { padding: 2rem 1rem; }
    .f8frbfkxtb70 { grid-template-columns: repeat(2, 1fr); }
    .rotdhozy576h { grid-template-columns: 1fr; }
    .i2w20j8w8igk { min-height: 220px; border-radius: 0.75rem; }
    .tec8wf0fo2hm { padding: 1rem 0; }
    .tec8wf0fo2hm .vroih9ahmzra { height: 45px; }
    .y7mvybdplybt { font-size: 0.775rem; }
    .tec8wf0fo2hm .gcjfsps7iwou { font-size: 0.75rem; }
    .f3uiul6wjb4d table { overflow-x: auto; white-space: nowrap; display: block; text-align: left; }
    .mo18wincxiyz .gcjfsps7iwou { padding: 0.375rem 1rem; font-size: 0.875rem; }
    .f3uiul6wjb4d { font-size: 1rem; }
    .f3uiul6wjb4d img {
      float: none !important; margin: 1.25rem auto !important;
      max-width: 100%; height: auto;
    }
    .hx58vjzs2vpe, .okzrnktoy652 { width: 100%; }
    .vxcs01r99luy .jgpd94zrkdy8 { flex-direction: column; }
  }
`

export default function HomepageTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const data: SiteData = require('../data.json')
  const [slotStartIndex, setSlotStartIndex] = useState(0)
  const [bonusStartIndex, setBonusStartIndex] = useState(0)
  const [showPopup, setShowPopup] = useState(false)
  const [isPopupDismissed, setIsPopupDismissed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null)

  const getHtmlHeadContent = () => {
    const pageSlug = page.slug?.replace(/^\/|\/$/g, '')
    const sourcePage = Array.isArray(data.pages)
      ? data.pages.find((item) => item.slug?.replace(/^\/|\/$/g, '') === pageSlug)
      : undefined
    const pageHtmlHead = [sourcePage?.htmlHead, sourcePage?.html_head, sourcePage?.htmlhead, page.htmlHead, page.html_head, page.htmlhead]
      .find((value) => typeof value === 'string' && value.trim())
    const siteHtmlHead = [data.html_head, data.htmlHead, data.htmlhead]
      .find((value) => typeof value === 'string' && value.trim())

    return pageHtmlHead || siteHtmlHead || ''
  }
  const htmlHeadContent = getHtmlHeadContent()
  const extractMetaDescription = (html: string): string => {
    if (!html) return ''
    const descriptionMatch =
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
      html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i)
    return descriptionMatch?.[1]?.trim() || ''
  }
  const pageSeoDescription = page.seoDescription || page.seo_description || site.seoDescription || site.seo_description || ''
  const pageSeoTitle = page.seoTitle || page.seo_title || site.seoTitle || site.seo_title || ''
  const metaDescription = pageSeoDescription || extractMetaDescription(htmlHeadContent)

  const renderHeadTags = (html: string) => {
    const normalizeAttributeName = (name: string) => {
      if (name === 'charset') return 'charSet'
      if (name === 'http-equiv') return 'httpEquiv'
      if (name === 'crossorigin') return 'crossOrigin'
      return name
    }

    const parseAttributes = (source: string) => {
      const attrs: Record<string, string | boolean> = {}
      const attrRegex = /([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g
      let match: RegExpExecArray | null

      while ((match = attrRegex.exec(source)) !== null) {
        const name = normalizeAttributeName(match[1].toLowerCase())
        attrs[name] = match[2] ?? match[3] ?? match[4] ?? true
      }

      return attrs
    }

    const tags: React.ReactNode[] = []
    const seenHeadTags = new Set<string>()
    const tagRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>|<(meta|link)\b([^>]*)\/?>/gi
    let match: RegExpExecArray | null

    while ((match = tagRegex.exec(html)) !== null) {
      const isScript = match[1] !== undefined
      const tagName = isScript ? 'script' : match[3]?.toLowerCase()
      const attrs = parseAttributes(isScript ? match[1] : match[4])
      const key = tags.length

      if (tagName === 'meta') {
        const metaName = typeof attrs.name === 'string' ? attrs.name.toLowerCase() : ''
        const metaProperty = typeof attrs.property === 'string' ? attrs.property.toLowerCase() : ''
        const metaHttpEquiv = typeof attrs.httpEquiv === 'string' ? attrs.httpEquiv.toLowerCase() : ''
        const metaContent = typeof attrs.content === 'string' ? attrs.content.toLowerCase() : ''
        const metaKey = metaName || metaProperty || metaHttpEquiv || (attrs.charSet ? 'charset' : '')
        const metaDedupKey = metaKey ? `meta:${metaKey}:${metaContent}` : `meta:${key}`
        if (metaName === 'description') continue
        if (seenHeadTags.has(metaDedupKey)) continue
        seenHeadTags.add(metaDedupKey)
        tags.push(<meta key={metaDedupKey} {...attrs} />)
      }

      if (tagName === 'link') {
        const linkRel = typeof attrs.rel === 'string' ? attrs.rel.toLowerCase() : ''
        const linkHreflang = typeof attrs.hrefLang === 'string' ? attrs.hrefLang : typeof attrs.hreflang === 'string' ? attrs.hreflang : ''
        const linkKey = linkRel === 'canonical' ? 'link:canonical' : `link:${linkRel}:${linkHreflang.toLowerCase()}:${attrs.href || key}`
        if (seenHeadTags.has(linkKey)) continue
        seenHeadTags.add(linkKey)
        tags.push(<link key={linkKey} {...attrs} />)
      }

      if (tagName === 'script') {
        tags.push(
          <script
            key={key}
            {...attrs}
            dangerouslySetInnerHTML={{ __html: match[2] || '' }}
          />
        )
      }
    }

    return tags
  }

  const mainBackground = page.main_background || site.main_background || '#1a202c'
  const secondaryBackground = page.secondary_background || site.secondary_background || '#2d3748'
  const buttonBackground = page.button_background || site.button_background || '#f59e0b'
  const ctaBackground = page.cta_background || site.cta_background || buttonBackground
  const buttonText = page.button_text || site.button_text || '#1a202c'
  const buttonTextColor = page.button_text_color || site.button_text_color || page.button_text || site.button_text || '#1a202c'
  const textColor = page.text_color || site.text_color || '#f7fafc'
  const colorHighlightText = page.color_highlight_text || site.color_highlight_text || '#f59e0b'
  const colorMainBtnText = page.color_main_btn_text || site.color_main_btn_text || 'fff'

  const siteName = site.site_name || site.name || 'LuckySpin'
  const heroTitle = page.heroTitle || page.hero_title || site.heroTitle || site.hero_title || 'Get 200% Bonus'
  const heroSubtitle = page.heroSubtitle || page.hero_subtitle || site.heroSubtitle || site.hero_subtitle || 'Up to \u20AC1,000 + 100 Free Spins'
  const pageHeroBadge = Object.prototype.hasOwnProperty.call(page, 'heroBadge') ? page.heroBadge : page.hero_badge
  const heroBadge = typeof pageHeroBadge === 'string' ? pageHeroBadge.trim() : ''
  const ctaText = page.ctaText || page.cta_text || site.ctaText || site.cta_text || 'Play Now'
  const tagline = page.tagline || site.tagline || 'Start your winning journey today with the best welcome offer in online gaming!'
  const pagePopupText = [page.popupText, page.popup_text].find((value) => typeof value === 'string' && value.trim())
  const sitePopupText = [site.popupText, site.popup_text].find((value) => typeof value === 'string' && value.trim())
  const popupText = pagePopupText || sitePopupText || 'Welcome Bonus: 100% up to $500 + 200 Free Spins!'

  const normalizeUrl = (url?: string) => {
    if (!url) return '#'
    if (/^https?:\/\//i.test(url)) return url
    return `https://${url}`
  }

  const urlSite = site.url || '/'
  const year = new Date().getFullYear()
  const faqTitle = page.faqTitle || page.faq_title || site.faqTitle || site.faq_title
  const pageFaqs = Array.isArray(page.faq) ? page.faq : Array.isArray(page.FAQ) ? page.FAQ : []
  const siteFaqs = Array.isArray(site.faq) ? site.faq : Array.isArray(site.FAQ) ? site.FAQ : []
  const faqs = pageFaqs.length > 0 ? pageFaqs : siteFaqs
  const loginText = page.login_text || site.login_text
  const registerText = page.register_text || site.register_text
  const slotsTitle = page.slots_title || site.slots_title
  const bonusTitle = page.bonus_title || site.bonus_title
  const getBonusBtn = page.get_bonus_btn_text || site.get_bonus_btn_text || 'Get Bonus'
  const redirectLink = page.redirect_link || site.redirect_link || ''
  const headerMenu = Array.isArray(page.header_menu) && page.header_menu.length > 0 ? page.header_menu : site.header_menu || []
  const footerMenu = Array.isArray(page.footer_menu) && page.footer_menu.length > 0 ? page.footer_menu : site.footer_menu || []
  const showBreadcrumbs = page.breadcrumbs === true || site.breadcrumbs === true
  const homeBreadcrumbName = page.home_name || site.home_name || 'Home'
  const formatBreadcrumbTitle = () => {
    const fallback = page.slug
      ? page.slug.replace(/^\/|\/$/g, '').replace(/[-_]+/g, ' ')
      : page.hero_title || siteName
    let title = page.title || page.hero_title || fallback
    const namesToRemove = [site.site_name, site.name, site.url]
      .filter(Boolean)
      .map((name) => String(name).replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, ''))

    namesToRemove.forEach((name) => {
      title = title.replace(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[-|:]?\\s*`, 'i'), '')
    })

    return title.trim() || fallback
  }
  const currentPageTitle = formatBreadcrumbTitle()

  const replaceVariables = (content: string): string => {
    if (!content) return content
    let result = content
    const variableRegex = /\{\{([^}]+)\}\}/g
    result = result.replace(variableRegex, (match, variableName) => {
      const trimmedName = variableName.trim()
      const pageValue = page[trimmedName]
      const siteValue = site[trimmedName]

      if (pageValue !== undefined && pageValue !== null) {
        return String(pageValue)
      }
      if (siteValue !== undefined && siteValue !== null) {
        return String(siteValue)
      }
      return match
    })
    return result
  }

  const contentSource = page.content || site.content || ''
  const processedContent = contentSource ? replaceVariables(contentSource) : ''

  let pageSlots: Slot[] = []
  if (Array.isArray(page.Slots)) {
    pageSlots = page.Slots
  } else if (Array.isArray(page.slots)) {
    pageSlots = page.slots
  }

  const siteSlots = Array.isArray(site.Slots) && site.Slots.length > 0
    ? site.Slots
    : Array.isArray(site.slots) ? site.slots : []
  const slots = pageSlots.length > 0 ? pageSlots : siteSlots

  let pageBonuses: Bonus[] = []
  if (Array.isArray(page.Bonuses)) {
    pageBonuses = page.Bonuses
  } else if (Array.isArray(page.bonuses)) {
    pageBonuses = page.bonuses
  }

  const siteBonusFallbacks = Array.isArray(site.bonuses) ? site.bonuses : []
  const siteBonuses = Array.isArray(site.Bonuses) && site.Bonuses.length > 0
    ? site.Bonuses
    : siteBonusFallbacks
  const bonuses = pageBonuses.length > 0 ? pageBonuses : siteBonuses

  const dynamicStyles = `
    :root {
      --background: ${mainBackground};
      --foreground: ${textColor};
      --card: ${secondaryBackground};
      --primary: ${colorHighlightText};
      --primary-foreground: ${buttonText};
      --secondary: ${secondaryBackground};
      --muted: ${mainBackground};
      --muted-foreground: ${textColor}cc;
      --border: ${colorHighlightText}33;
      --radius: 0.5rem;
      --button-bg: ${buttonBackground};
      --cta-bg: ${ctaBackground};
      --button-text: ${buttonText};
      --button-text-color: ${buttonTextColor};
      --color-main-btn: ${colorMainBtnText};
    }
  `

  const visibleSlots = 5
  const visibleBonuses = 5

  const handleSlotPrev = () => setSlotStartIndex((prev) => Math.max(0, prev - 1))
  const handleSlotNext = () => setSlotStartIndex((prev) => Math.min(slots.length - visibleSlots, prev + 1))
  const handleBonusPrev = () => setBonusStartIndex((prev) => Math.max(0, prev - 1))
  const handleBonusNext = () => setBonusStartIndex((prev) => Math.min(bonuses.length - visibleBonuses, prev + 1))

  const getLogoUrl = (slot: Slot) => {
    if (!slot.logo) return ''
    if (typeof slot.logo === 'string') return slot.logo
    if (Array.isArray(slot.logo) && slot.logo.length > 0) return slot.logo[0].url || ''
    if (typeof slot.logo === 'object' && 'url' in slot.logo) return slot.logo.url || ''
    return ''
  }

  const getMediaUrl = (media?: MediaFile | MediaFile[] | string) => {
    if (!media) return ''
    if (typeof media === 'string') return media
    if (Array.isArray(media) && media.length > 0) return media[0].url || ''
    if (typeof media === 'object' && 'url' in media) return media.url || ''
    return ''
  }

  const getMediaAlt = (media?: MediaFile | MediaFile[] | string | null, fallback = '') => {
    if (!media) return fallback
    if (typeof media === 'string') return fallback
    if (Array.isArray(media)) return getMediaAlt(media[0], fallback)
    return media.alt || media.alternativeText || media.name || fallback
  }

  const getSlotDisplayName = (slot: Slot, fallbackIndex: number) => {
    const rawName = slot.logo_alt || slot.Name || slot.name || `Slot ${fallbackIndex + 1}`
    const trimmedName = rawName.trim()
    return trimmedName ? `${trimmedName.charAt(0).toUpperCase()}${trimmedName.slice(1)}` : `Slot ${fallbackIndex + 1}`
  }

  const footerImagesSource = Array.isArray(page.footer_images) && page.footer_images.length > 0
    ? page.footer_images
    : Array.isArray(page.footerImages) && page.footerImages.length > 0
      ? page.footerImages
      : Array.isArray(site.footer_images) && site.footer_images.length > 0
        ? site.footer_images
        : site.footerImages || []
  const footerImages = footerImagesSource
    .map((item, index) => ({
      ...item,
      imageUrl: getMediaUrl(item.image || undefined),
      imageAlt: item.alt || item.image_alt || getMediaAlt(item.image || undefined, `Footer certification ${index + 1}`),
    }))
    .filter((item) => item.imageUrl)

  const backgroundImage = getMediaUrl(page.heroImage || page.hero_image || site.heroImage || site.hero_image || site.main_background_img)

  useEffect(() => {
    const handleScroll = () => {
      if (!isPopupDismissed && window.scrollY > window.innerHeight * 0.5) setShowPopup(true)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isPopupDismissed])


  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{pageSeoTitle || page.title || site.site_name || site.name}</title>
        {metaDescription && <meta name="description" content={metaDescription} />}
        <meta name="robots" content={site.allow_indexing ? 'index,follow' : 'noindex,nofollow'} />
        {htmlHeadContent && renderHeadTags(htmlHeadContent)}
        {renderSeoMarkup({
          data,
          isHomepage: Boolean(page.isHomepage),
          slug: page.slug,
          title: pageSeoTitle || page.title || site.site_name || site.name,
          description: metaDescription,
          h1: heroTitle,
          logoSize: site.logo_size,
          pageName: page.title,
          lang: page.lang || data.language_code,
          image: page.heroImage || page.hero_image || data.main_background_img,
          createdAt: page.createdAt,
          updatedAt: page.updatedAt,
          htmlHead: htmlHeadContent,
          faqs,
          faqSchema: Boolean(site.faq_schema),
        })}
      </Head>
      <style dangerouslySetInnerHTML={{ __html: dynamicStyles }} />
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <div>
        <header>
          <div className="jgpd94zrkdy8">
            <div className="nqfy06fmtxch">
              <div className="thg3phiv4c4s">
                <a href={normalizeUrl(urlSite)}>
                  <img src={getMediaUrl(site.logo)} alt={getMediaAlt(site.logo, siteName)} className="vroih9ahmzra"/>
                </a>
              </div>
              <nav className={`rmxs65qu9u4m ${isMobileMenuOpen ? 'gr1cqnd9sc1l' : ''}`}>
                <button
                  type="button"
                  className="pyfr1ju4utq8"
                  aria-label="Close menu"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <ul className="at8kehj0f1vo">
                  {headerMenu.length > 0 ? (
                    headerMenu.map((item, index) => (
                      <li key={item.id || index} className="rumt78cymhix">
                        <a
                          href={item.link && item.link.trim() ? item.link : redirectLink}
                          className="mdez9yu03j7h"
                        >
                          {item.label}
                          {item.submenu && item.submenu.length > 0 && <span className="zno7qct207yq">{'\u25BC'}</span>}
                        </a>
                        {item.submenu && item.submenu.length > 0 && (
                          <div className="yryv0orlym8e">
                            {item.submenu.map((subitem, subindex) => (
                              <a
                                key={subitem.id || subindex}
                                href={subitem.link && subitem.link.trim() ? subitem.link : redirectLink}
                              >
                                {subitem.label}
                              </a>
                            ))}
                          </div>
                        )}
                      </li>
                    ))
                  ) : (
                    <>
                      <li><a href="#home" className="mdez9yu03j7h">Home</a></li>
                      <li><a href="#slots" className="mdez9yu03j7h">Slots</a></li>
                      <li><a href="#bonuses" className="mdez9yu03j7h">Bonuses</a></li>
                    </>
                  )}
                </ul>
              </nav>
              <div className="mo18wincxiyz">
                {loginText && (
                  <button className="gcjfsps7iwou tlngn7c0e92z" onClick={() => { window.location.href = redirectLink || '/' }}>
                    {loginText}
                  </button>
                )}
                {registerText && (
                  <button className="gcjfsps7iwou mxkefosta2o0" onClick={() => { window.location.href = redirectLink || '/' }}>
                    {registerText}
                  </button>
                )}
              </div>
              <button
                type="button"
                className="w381yadkexzv"
                aria-label="Open menu"
                aria-expanded={isMobileMenuOpen}
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <main>
        {showBreadcrumbs && (
          <section className="yrz4csol7tkc" aria-label="Breadcrumb">
            <div className="jgpd94zrkdy8">
              <nav className="l6e5b4pc99pf">
                <a href="/">{homeBreadcrumbName}</a>
                <span className="aiclsopeybau">{'\u00bb'}</span>
                <span className="hh08wbc0d3nn">{currentPageTitle}</span>
              </nav>
            </div>
          </section>
        )}

        <section
          id="home"
          className="gf2t35pg7vm5"
          style={{
            backgroundImage: backgroundImage
              ? `url(${backgroundImage})`
              : `linear-gradient(135deg, var(--secondary) 0%, var(--background) 100%)`,
          }}
        >
          <div className="uffjqndq2en0"></div>
          <div className="xqa5vx2h5z79"></div>
          <div className="xx22hz0y1oyd"></div>
          <div className="jgpd94zrkdy8">
            <div className="p5ltb43wwdsh">
              {heroBadge && <span className="td1c1okoaypp">{heroBadge}</span>}
              <div className="xxcbp53situa">
                <h1 className="wdl7888b1tex">
                  <span className="jzf5se4f571m">{heroTitle}</span>
                </h1>
                <p className="momrugsomqoq">{heroSubtitle}</p>
                <p className="gayc5k5zidco">
                  {tagline}
                </p>
              </div>
              <button
                className="gcjfsps7iwou mxkefosta2o0 kl1ws7hflv1f yda7m724aisr gsdj66txonus"
                onClick={() => { window.location.href = redirectLink || '/' }}
              >
                {ctaText}
              </button>
            </div>
          </div>
        </section>

        {slots.length > 0 && (
          <section id="slots" className="mychxe3anopk">
            <div className="jgpd94zrkdy8">
              {slotsTitle && <h2 className="okzrnktoy652">{slotsTitle}</h2>}
              <div className="cyjmmzbpdnm1">
                {slots.length > visibleSlots && (
                <button onClick={handleSlotPrev} disabled={slotStartIndex === 0} className="lkt4l48ufhcr uo0xtkb0bwi4">
                  <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                )}
                <div className="f8frbfkxtb70">
                  {slots.map((slot, slotIndex) => {
                    const index = slotIndex
                    const isSlotHidden = slotIndex < slotStartIndex || slotIndex >= slotStartIndex + visibleSlots
                    const logoUrl = getLogoUrl(slot)
                    const slotName = getSlotDisplayName(slot, slotIndex)
                    return (
                      <div key={slot.id || index} className={`ap9kfwdkfrfm${isSlotHidden ? ' y2qqr1g4oc3a' : ''}`}>
                        {logoUrl ? (
                          <img src={logoUrl} alt={slot.logo_alt || getMediaAlt(slot.logo, slotName)} className="xf3zn4yyv2fn" />
                        ) : (
                          <div className="xf3zn4yyv2fn" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                            {'\uD83C\uDFB0'}
                          </div>
                        )}
                        <div className="xaq3v8fs4zfo">
                          <div className="rlcgdmtbldtn">
                            <span className="wrap50yniblh">{slotName}</span>
                            <button className="gcjfsps7iwou mxkefosta2o0 oyvm5g48k08g" aria-label="Play" onClick={() => slot.link && (window.location.href = slot.link)}>▶️</button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                {slots.length > visibleSlots && (
                <button onClick={handleSlotNext} disabled={slotStartIndex >= slots.length - visibleSlots} className="lkt4l48ufhcr xgu7xu214h91">
                  <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                )}
              </div>
            </div>
          </section>
        )}

        {bonuses.length > 0 && (
          <section id="bonuses" className="d4usnrz7lu2i">
            <div className="jgpd94zrkdy8">
              {bonusTitle && <h2 className="okzrnktoy652">{bonusTitle}</h2>}
              <div className="cyjmmzbpdnm1">
                {bonuses.length > visibleBonuses && (
                <button onClick={handleBonusPrev} disabled={bonusStartIndex === 0} className="lkt4l48ufhcr uo0xtkb0bwi4">
                  <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                )}
                <div className="rotdhozy576h">
                  {bonuses.map((bonus, bonusIndex) => {
                    const index = bonusIndex
                    const isBonusHidden = bonusIndex < bonusStartIndex || bonusIndex >= bonusStartIndex + visibleBonuses
                    const siteBonus = siteBonuses[bonusIndex]
                    const fallbackBonus = siteBonusFallbacks[bonusIndex]
                    const bonusLogo = getMediaUrl(bonus.logo)
                    const bonusName = bonus.Name || bonus.name || siteBonus?.Name || siteBonus?.name || fallbackBonus?.Name || fallbackBonus?.name || `Bonus ${bonusIndex + 1}`
                    return (
                      <div key={bonus.id || index} className={`i2w20j8w8igk${isBonusHidden ? ' y2qqr1g4oc3a' : ''}`}>
                        <div className="ljb0dbg5lc70">
                          {bonusLogo ? (
                            <img src={bonusLogo} alt={bonus.logo_alt || getMediaAlt(bonus.logo, bonusName)} />
                          ) : (
                            <svg className="fv6aftrzgg5k" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                            </svg>
                          )}
                        </div>
                        <div className="jo17flneep0x">
                          <h3 className="nehw472rzmez">{bonusName}</h3>
                          <button
                            className="gcjfsps7iwou mxkefosta2o0"
                            style={{ width: '100%', padding: '0.5rem' }}
                            onClick={() => bonus.link && (window.location.href = bonus.link)}
                          >
                            {getBonusBtn}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
                {bonuses.length > visibleBonuses && (
                <button onClick={handleBonusNext} disabled={bonusStartIndex >= bonuses.length - visibleBonuses} className="lkt4l48ufhcr xgu7xu214h91">
                  <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                )}
              </div>
            </div>
          </section>
        )}

        {processedContent && (
          <section className="jztj4tzov142">
            <div className="jgpd94zrkdy8">
              <div className="f3uiul6wjb4d" dangerouslySetInnerHTML={{ __html: wrapH2Sections(cleanInternalLinks(processedContent, data.url || data.name)) }} />
            </div>
          </section>
        )}

        {faqs.length > 0 && (
          <section id="faq" className="vxcs01r99luy">
            <div className="jgpd94zrkdy8">
              <div className="f3uiul6wjb4d">
                <h2 className="xid7yrky5tfs">{faqTitle}</h2>
                <div className="hx58vjzs2vpe">
                  {faqs.map((item, index) => {
                    const isOpen = openFaqIndex === index
                    return (
                      <div key={item.id || index} className="nrzxi1xgafhe">
                        <div className="kkm1e5kqbhmi" onClick={() => setOpenFaqIndex(isOpen ? null : index)}>
                          {item.question}
                          <span className={`hsd38fxyua7r ${isOpen ? 'gr1cqnd9sc1l' : ''}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="m6 9 6 6 6-6"></path>
                            </svg>
                          </span>
                        </div>
                        <div className={`gtjcf2iwur1z ${isOpen ? 'gr1cqnd9sc1l' : ''}`}>{item.answer}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        </main>

        <footer>
          <div className="jgpd94zrkdy8">
            <div className="kqkowa4abibv">
              <div className="ko1ye9gmlk1r">
                <div className="thg3phiv4c4s">
                  <a href={normalizeUrl(urlSite)}>
                    <img src={getMediaUrl(site.logo)} alt={getMediaAlt(site.logo, siteName)} className="vroih9ahmzra"/>
                  </a>
                </div>
                <div className="xjhquflpty8u">
                  {footerImages.length > 0 ? (
                    footerImages.map((item, index) => (
                      <a key={item.id || index} href={item.link || '#'} className="z5mjnmkhb5ob" target="_blank" rel="nofollow">
                        <img src={item.imageUrl} alt={item.imageAlt} className="dtzgon07ayov" />
                      </a>
                    ))
                  ) : (
                    <>
                      <div className="wkk6dw1c5awk">
                        <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <span>FairPlay</span>
                      </div>
                      <div className="hyfssm49b5op">18+</div>
                    </>
                  )}
                </div>
                <div className="bu876jbv55ft">
                  {footerMenu.length > 0 && (
                    footerMenu.map((item, index) => (
                      <div key={item.id || index} className="ix4oiucb2760">
                        <a
                          href={item.link && item.link.trim() ? item.link : redirectLink}
                          className="ct2y0oj6om3c"
                        >
                          {item.label}
                        </a>
                        {item.submenu && item.submenu.length > 0 && (
                          <div className="i65ix5vjglfw">
                            {item.submenu.map((subitem, subindex) => (
                              <a
                                key={subitem.id || subindex}
                                href={subitem.link && subitem.link.trim() ? subitem.link : redirectLink}
                              >
                                {subitem.label}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="sco4ba19a5yz">
                <p className="wne84c7xt6z1">
                  {site.footer_text || `\u00A9 ${year}. All rights reserved. ${siteName} Casino.`}
                </p>
              </div>
            </div>
          </div>
        </footer>

        <div className={`ogt5sa4bo6n8 ${showPopup ? '' : 'olo0meywrhyx'}`}>
          <div className="jgpd94zrkdy8">
            <div className="tec8wf0fo2hm">
              {getMediaUrl(page.popup_logo || site.popup_logo) && (
                <div className="thg3phiv4c4s">
                  <img src={getMediaUrl(page.popup_logo || site.popup_logo)} alt={getMediaAlt(page.popup_logo, getMediaAlt(site.popup_logo, 'Logo'))} className="vroih9ahmzra" />
                </div>
              )}
              <div className="y7mvybdplybt">{popupText}</div>
              <div className="lmsinyy7trw3">
                <button className="gcjfsps7iwou mxkefosta2o0 gsdj66txonus" onClick={() => { window.location.href = redirectLink || '/' }}>
                  {getBonusBtn}
                </button>
                <button
                  className="i4rcsqf3wuqg"
                  onClick={() => {
                    setShowPopup(false)
                    setIsPopupDismissed(true)
                  }}
                >
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
