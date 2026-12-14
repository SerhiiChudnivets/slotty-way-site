import React, { useEffect, useState } from 'react'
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

interface MenuItem {
  id?: number
  label: string
  url?: string
  link?: string
  open_in_new_tab?: boolean
  openInNewTab?: boolean
  submenu?: MenuItem[]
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
  login_text?: string
  register_text?: string
  redirect_link?: string
  main_background?: string
  secondary_background?: string
  button_background?: string
  button_text?: string
  button_text_color?: string
  text_color?: string
  color_highlight_text?: string
  color_main_btn_text?: string
  cta_background?: string
  tagline?: string
  header_menu?: MenuItem[]
  footer_menu?: MenuItem[]
  footer_images?: FooterImage[]
  footerImages?: FooterImage[]
  popup_logo?: any
  popup_text?: string
  popupText?: string
  get_bonus_btn_text?: string
  logo?: any
  [key: string]: any
}

interface SiteData {
  name: string
  url: string
  site_name?: string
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
  heroTitle?: string
  hero_subtitle?: string
  heroSubtitle?: string
  hero_badge?: string
  cta_text?: string
  tagline?: string
  content?: string
  main_background?: string
  secondary_background?: string
  button_background?: string
  button_text?: string
  button_text_color?: string
  text_color?: string
  color_highlight_text?: string
  color_main_btn_text?: string
  cta_background?: string
  main_background_img?: any
  footer_images?: FooterImage[]
  footerImages?: FooterImage[]
  popup_logo?: any
  popup_text?: string
  popupText?: string
  get_bonus_btn_text?: string
  html_head?: string
  htmlHead?: string
  htmlhead?: string
  seo_title?: string
  seoTitle?: string
  seo_description?: string
  seoDescription?: string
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
  .vroih9ahmzra { width: 100%; height: 45px; object-fit: contain; }
  .b6wqruuftidr { font-size: 1.5rem; font-weight: 700; color: var(--primary); text-decoration: none; }
  .mo18wincxiyz { display: flex; gap: 0.75rem; }

  .w381yadkexzv,
  .pyfr1ju4utq8 {
    display: none; align-items: center; justify-content: center;
    width: 2.5rem; height: 2.5rem; border: 1px solid var(--border);
    border-radius: 0.5rem; background: transparent; color: var(--foreground); cursor: pointer;
  }

  .gcjfsps7iwou {
    padding: 0.5rem 1.5rem; font-weight: 600; border-radius: calc(var(--radius) * 1);
    cursor: pointer; transition: all 0.3s; border: none; font-size: 0.95rem;
  }
  .tlngn7c0e92z { background: transparent; border: 1px solid var(--primary); color: var(--primary); }
  .tlngn7c0e92z:hover { background: var(--primary); color: var(--primary-foreground); }
  .mxkefosta2o0 { background: var(--button-bg); color: var(--button-text-color); }
  .mxkefosta2o0:hover { opacity: 0.9; }
  .kl1ws7hflv1f { padding: 1rem 2rem; font-size: 1.125rem; }
  .yda7m724aisr { background: var(--cta-bg); box-shadow: 0 0 30px hsla(var(--button-bg), 0.4); }
  .ogt5sa4bo6n8 .gsdj66txonus { background: var(--cta-bg); }
  .gsdj66txonus { color: var(--color-main-btn); box-shadow: 0 0 10px var(--primary); }

  .at8kehj0f1vo {
    display: flex; align-items: center; justify-content: center; gap: 2rem;
    overflow-x: auto; color: var(--primary);
  }
  .at8kehj0f1vo li { list-style-type: none; }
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
  .yryv0orlym8e a:hover { background: var(--background); color: var(--primary); }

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
  .p5ltb43wwdsh {
    position: relative; height: 100%; display: flex; flex-direction: column;
    justify-content: center; max-width: 40rem;
  }
  .td1c1okoaypp {
    display: inline-block; background: rgba(0, 0, 0, 0.8);
    color: var(--primary); padding: 0.25rem 1rem; border-radius: 9999px;
    font-size: 0.875rem; font-weight: 600; margin-bottom: 1rem; width: fit-content;
  }
  .xxcbp53situa {
    background: rgba(0, 0, 0, 0.75); padding: 1.5rem; border-radius: 1rem; margin-bottom: 1rem;
  }
  .wdl7888b1tex {
    font-size: 3.5rem; font-weight: 700; color: var(--primary);
    margin-bottom: 1rem; line-height: 1.1;
  }
  .momrugsomqoq { font-size: 1.25rem; color: var(--primary); margin-bottom: 0.5rem; }
  .gayc5k5zidco { color: var(--muted-foreground); margin-bottom: 2rem; }

  .jztj4tzov142 { padding: 2rem 0; background: var(--background); }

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
  .f3uiul6wjb4d {
    max-width: none; margin: 0 auto; padding: 0 2rem; color: var(--foreground);
    line-height: 1.5; font-size: 1rem;
  }
  .f3uiul6wjb4d h1, .f3uiul6wjb4d h2, .f3uiul6wjb4d h3, .f3uiul6wjb4d h4 {
    line-height: 1.25;
    color: var(--primary); margin: 1.5rem 0 0.75rem; font-weight: 700; text-align: center;
  }
  .f3uiul6wjb4d h1 { font-size: 2.5rem; }
  .f3uiul6wjb4d h2 { font-size: 2rem; }
  .f3uiul6wjb4d h3 { font-size: 1.5rem; }
  .f3uiul6wjb4d p {
    margin-bottom: 1rem; color: var(--muted-foreground);
    line-height: 1.5; font-size: 1rem; font-weight: 200;
  }
  .f3uiul6wjb4d a { color: var(--button-bg); text-decoration: underline; }
  .f3uiul6wjb4d a:hover { opacity: 0.8; }
  /* Внутрішня перелінковка — кольором заголовків */
  .f3uiul6wjb4d a[href^="/"], .f3uiul6wjb4d a[href^="#"] { color: var(--primary); }
  .f3uiul6wjb4d img {
    display: block; max-width: 100%; height: auto; object-fit: contain; border-radius: 0.5rem;
  }
  .f3uiul6wjb4d ul, .f3uiul6wjb4d ol {
    margin: 1rem 0; padding-left: 1.25rem; color: var(--muted-foreground);
  }
  .f3uiul6wjb4d li { margin-bottom: 0.25rem; }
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
  .f3uiul6wjb4d blockquote {
    border-left: 4px solid var(--primary); padding-left: 1.5rem;
    margin: 1.5rem 0; font-style: italic; color: var(--muted-foreground);
  }

  footer {
    background: var(--secondary); border-top: 1px solid var(--border); padding: 2rem 0 7rem 0;
  }
  .kqkowa4abibv { display: flex; flex-direction: column; gap: 1.5rem; }
  .ko1ye9gmlk1r {
    display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1.5rem;
  }
  .xjhquflpty8u { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; }
  .z5mjnmkhb5ob { display: flex; align-items: center; line-height: 0; transition: opacity 0.2s ease; }
  .z5mjnmkhb5ob:hover { opacity: 0.8; }
  .dtzgon07ayov { display: block; max-width: 160px; max-height: 42px; object-fit: contain; }
  .wkk6dw1c5awk { display: flex; align-items: center; gap: 0.5rem; color: var(--muted-foreground); font-size: 0.875rem; }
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
  .i65ix5vjglfw a:hover { background: var(--background); color: var(--primary); }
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
    display: flex; align-items: center; justify-content: space-between;
    padding: 1rem; gap: 1rem;
  }

  .y7mvybdplybt {
    font-size: 1.125rem; font-weight: 700; color: var(--primary);
    flex: 1; text-align: center;
  }

  .lmsinyy7trw3 { display: flex; align-items: center; gap: 0.5rem; }

  .i4rcsqf3wuqg {
    padding: 0.25rem; color: var(--muted-foreground); background: transparent;
    border: none; cursor: pointer; transition: color 0.3s;
  }
  .i4rcsqf3wuqg:hover { color: var(--foreground); }

  /* Mobile: side paddings halved */
  @media (max-width: 768px) {
    .jgpd94zrkdy8 { padding: 0 0.5rem; }
    .f8frbfkxtb70, .rotdhozy576h, .f3uiul6wjb4d { padding: 0 1rem; }
    .xxcbp53situa { padding: 1.5rem 0.75rem; }
    .uo0xtkb0bwi4 { left: -0.5rem; }
    .xgu7xu214h91 { right: -0.5rem; }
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
    .gf2t35pg7vm5 { padding: 2rem 1rem; }
    .wdl7888b1tex { font-size: 2.5rem; }
    .tec8wf0fo2hm { padding: 1rem 0; }
    .tec8wf0fo2hm .vroih9ahmzra { height: 30px; }
    .y7mvybdplybt { font-size: 0.775rem; }
    .tec8wf0fo2hm .gcjfsps7iwou { font-size: 0.75rem; }
    .f3uiul6wjb4d { font-size: 1rem; }
    .f3uiul6wjb4d table { overflow-x: auto; white-space: nowrap; display: block; text-align: left; }
    .f3uiul6wjb4d img {
      float: none !important; margin: 1.25rem auto !important;
      max-width: 100%; height: auto;
    }
    .mo18wincxiyz .gcjfsps7iwou { padding: 0.375rem 1rem; font-size: 0.875rem; }
  }
`

export default function MinimalTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const data: SiteData = require('../data.json')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showPopup, setShowPopup] = useState(false)
  const [isPopupDismissed, setIsPopupDismissed] = useState(false)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null)

  const getMediaUrl = (media?: MediaFile | MediaFile[] | string | null) => {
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

  const normalizeUrl = (url?: string) => {
    if (!url) return '#'
    if (/^https?:\/\//i.test(url)) return url
    return `https://${url}`
  }

  const getHtmlHeadContent = () => {
    const pageSlug = page.slug?.replace(/^\/|\/$/g, '')
    const sourcePage = Array.isArray(data.pages)
      ? data.pages.find((item) => item.slug?.replace(/^\/|\/$/g, '') === pageSlug)
      : undefined
    const pageHtmlHead = [sourcePage?.htmlHead, sourcePage?.html_head, sourcePage?.htmlhead, page.htmlHead, page.html_head, page.htmlhead]
      .find((value) => typeof value === 'string' && value.trim())
    const dataHtmlHead = [data.html_head, data.htmlHead, data.htmlhead]
      .find((value) => typeof value === 'string' && value.trim())

    return pageHtmlHead || dataHtmlHead || ''
  }

  const extractMetaDescription = (html: string): string => {
    if (!html) return ''
    const descriptionMatch =
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
      html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i)
    return descriptionMatch?.[1]?.trim() || ''
  }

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

  const htmlHeadContent = getHtmlHeadContent()
  const mainBackground = page.main_background || site.main_background || '#1a202c'
  const secondaryBackground = page.secondary_background || site.secondary_background || '#2d3748'
  const buttonBackground = page.button_background || site.button_background || '#f59e0b'
  const ctaBackground = page.cta_background || site.cta_background || buttonBackground
  const buttonText = page.button_text || site.button_text || '#1a202c'
  const buttonTextColor = page.button_text_color || site.button_text_color || page.button_text || site.button_text || '#1a202c'
  const textColor = page.text_color || site.text_color || '#f7fafc'
  const colorHighlightText = page.color_highlight_text || site.color_highlight_text || '#f59e0b'
  const colorMainBtnText = page.color_main_btn_text || site.color_main_btn_text || '#fff'
  const siteName = site.site_name || site.name || 'LuckySpin'
  const pageSeoDescription = page.seoDescription || page.seo_description || site.seoDescription || site.seo_description || ''
  const pageSeoTitle = page.seoTitle || page.seo_title || site.seoTitle || site.seo_title || ''
  const metaDescription = pageSeoDescription || extractMetaDescription(htmlHeadContent)
  const heroTitle = page.heroTitle || page.hero_title || site.heroTitle || site.hero_title || page.title || siteName
  const heroSubtitle = page.heroSubtitle || page.hero_subtitle || site.heroSubtitle || site.hero_subtitle || ''
  const pageHeroBadge = Object.prototype.hasOwnProperty.call(page, 'heroBadge') ? page.heroBadge : page.hero_badge
  const heroBadge = typeof pageHeroBadge === 'string' ? pageHeroBadge.trim() : ''
  const pageCtaText = [page.ctaText, page.cta_text].find((value) => typeof value === 'string' && value.trim())
  const ctaText = pageCtaText || site.ctaText || site.cta_text || ''
  const redirectLink = page.cta_link || page.redirect_link || site.redirect_link || '/'
  const loginText = page.login_text || site.login_text
  const registerText = page.register_text || site.register_text
  const headerMenu = Array.isArray(page.header_menu) && page.header_menu.length > 0 ? page.header_menu : site.header_menu || []
  const footerMenu = Array.isArray(page.footer_menu) && page.footer_menu.length > 0 ? page.footer_menu : site.footer_menu || []
  const urlSite = site.url || '/'
  const year = new Date().getFullYear()

  useEffect(() => {
    const handleScroll = () => {
      if (!isPopupDismissed && window.scrollY > window.innerHeight * 0.5) {
        setShowPopup(true)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isPopupDismissed])

  const faqTitle = page.faqTitle || page.faq_title || site.faqTitle || site.faq_title
  const pageFaqs = Array.isArray(page.faq) ? page.faq : Array.isArray(page.FAQ) ? page.FAQ : []
  const siteFaqs = Array.isArray(site.faq) ? site.faq : Array.isArray(site.FAQ) ? site.FAQ : []
  const faqs: { id?: number; question: string; answer: string }[] = pageFaqs.length > 0 ? pageFaqs : siteFaqs


  const replaceVariables = (content: string): string => {
    if (!content) return content
    return content.replace(/\{\{([^}]+)\}\}/g, (match, variableName) => {
      const trimmedName = variableName.trim()
      const pageValue = page[trimmedName]
      const siteValue = site[trimmedName]

      if (pageValue !== undefined && pageValue !== null) return String(pageValue)
      if (siteValue !== undefined && siteValue !== null) return String(siteValue)
      return match
    })
  }

  const contentSource = page.content || site.content || ''
  const processedContent = contentSource ? replaceVariables(contentSource) : ''
  const backgroundImage = getMediaUrl(page.heroImage || page.hero_image || site.heroImage || site.hero_image || site.main_background_img)
  const popupLogoSource = page.popup_logo || site.popup_logo
  const popupLogo = getMediaUrl(popupLogoSource)
  const pagePopupText = [page.popupText, page.popup_text].find((value) => typeof value === 'string' && value.trim())
  const sitePopupText = [site.popupText, site.popup_text].find((value) => typeof value === 'string' && value.trim())
  const popupText = pagePopupText || sitePopupText || page.tagline || site.tagline || ''
  const popupButtonText = pageCtaText || page.get_bonus_btn_text || site.get_bonus_btn_text || ctaText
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
                  {getMediaUrl(page.logo || site.logo) ? (
                    <img src={getMediaUrl(page.logo || site.logo)} alt={getMediaAlt(page.logo, getMediaAlt(site.logo, siteName))} className="vroih9ahmzra" />
                  ) : (
                    <span className="b6wqruuftidr">{siteName}</span>
                  )}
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
                  {headerMenu.map((item, index) => (
                    <li key={item.id || index} className="rumt78cymhix">
                      <a href={item.link && item.link.trim() ? item.link : redirectLink} className="mdez9yu03j7h">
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
                  ))}
                </ul>
              </nav>
              <div className="mo18wincxiyz">
                {loginText && (
                  <button className="gcjfsps7iwou tlngn7c0e92z" onClick={() => { window.location.href = redirectLink }}>
                    {loginText}
                  </button>
                )}
                {registerText && (
                  <button className="gcjfsps7iwou mxkefosta2o0" onClick={() => { window.location.href = redirectLink }}>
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
        <section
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
                <h1 className="wdl7888b1tex">{heroTitle}</h1>
                {heroSubtitle && <p className="momrugsomqoq">{heroSubtitle}</p>}
                {(page.tagline || site.tagline) && (
                  <p className="gayc5k5zidco">{page.tagline || site.tagline}</p>
                )}
              </div>
              {ctaText && (
                <button
                  className="gcjfsps7iwou mxkefosta2o0 kl1ws7hflv1f yda7m724aisr gsdj66txonus"
                  onClick={() => { window.location.href = redirectLink }}
                >
                  {ctaText}
                </button>
              )}
            </div>
          </div>
        </section>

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
                {faqTitle && <h2 className="xid7yrky5tfs">{faqTitle}</h2>}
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
                    {getMediaUrl(page.logo || site.logo) ? (
                      <img src={getMediaUrl(page.logo || site.logo)} alt={getMediaAlt(page.logo, getMediaAlt(site.logo, siteName))} className="vroih9ahmzra" />
                    ) : (
                      <span className="b6wqruuftidr">{siteName}</span>
                    )}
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
                      <div className="wkk6dw1c5awk">FairPlay</div>
                      <div className="hyfssm49b5op">18+</div>
                    </>
                  )}
                </div>
                <div className="bu876jbv55ft">
                  {footerMenu.map((item, index) => (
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
                  ))}
                </div>
              </div>
              <div className="sco4ba19a5yz">
                <p className="wne84c7xt6z1">
                  {site.footer_text || `© ${year}. All rights reserved. ${siteName}.`}
                </p>
              </div>
            </div>
          </div>
        </footer>

        {(popupText || popupButtonText || popupLogo) && (
          <div className={`ogt5sa4bo6n8 ${showPopup ? '' : 'olo0meywrhyx'}`}>
            <div className="jgpd94zrkdy8">
              <div className="tec8wf0fo2hm">
                {popupLogo && (
                  <div className="thg3phiv4c4s">
                    <img src={popupLogo} alt={getMediaAlt(page.popup_logo, getMediaAlt(site.popup_logo, 'Logo'))} className="vroih9ahmzra" />
                  </div>
                )}
                {popupText && <div className="y7mvybdplybt">{popupText}</div>}

                <div className="lmsinyy7trw3">
                  {popupButtonText && (
                    <button
                      className="gcjfsps7iwou mxkefosta2o0 gsdj66txonus"
                      onClick={() => { window.location.href = redirectLink }}
                    >
                      {popupButtonText}
                    </button>
                  )}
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
        )}
      </div>
    </>
  )
}
