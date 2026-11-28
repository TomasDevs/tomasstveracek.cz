// Vite plugin: build-time i18n
// Replaces {{key}} placeholders in HTML with translations from JSON files.
// Dev: serves CS at / and EN at /en/ via middleware
// Build: keeps placeholders through the Vite build, then renders every page
// once per language from that placeholder HTML (CS at /, EN at /en/).

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const BASE_URL = 'https://tomasstveracek.cz'
const DEFAULT_LANG = 'cs'
const LANGUAGES = ['cs', 'en']

// Pages: URL path (in the default language) -> source file
const PAGES = [
  { urlPath: '/', sourceFile: 'index.html' },
  { urlPath: '/projects/alfa/', sourceFile: 'src/pages/projects/alfa.html' },
  { urlPath: '/privacy/', sourceFile: 'src/pages/privacy.html' },
]

function loadTranslations(lang) {
  const filePath = resolve(__dirname, `src/i18n/${lang}.json`)
  return JSON.parse(readFileSync(filePath, 'utf-8'))
}

// URL of a page in a given language: /projects/alfa/ -> /en/projects/alfa/
function localizedPath(pagePath, lang) {
  return lang === DEFAULT_LANG ? pagePath : `/${lang}${pagePath}`
}

function replacePlaceholders(html, translations) {
  return html.replace(/\{\{(\S+?)\}\}/g, (match, key) => {
    if (key in translations) return translations[key]
    console.warn(`[i18n] Missing translation key: "${key}"`)
    return match
  })
}

// Prefix internal root-relative links with /<lang>/ so non-default pages
// link to pages in the same language. Skips assets, public files, Vite
// internals and links already localized.
function localizeLinks(html, lang) {
  if (lang === DEFAULT_LANG) return html
  const skip = `(?!${lang}(?:/|["'#?])|assets/|favicon/|src/|@|/)`
  return html.replace(new RegExp(`(<a\\b[^>]*?\\shref=)(["'])/${skip}`, 'g'), `$1$2/${lang}/`)
}

function stripHreflangLinks(html) {
  return html.replace(/\s*<link rel="alternate" hreflang="[^"]*"[^>]*\/>/g, '')
}

function addHreflangLinks(html, pagePath) {
  const tags = [
    ...LANGUAGES.map((lang) => `<link rel="alternate" hreflang="${lang}" href="${BASE_URL}${localizedPath(pagePath, lang)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${BASE_URL}${pagePath}" />`,
  ].join('\n    ')
  return html.replace('</head>', `    ${tags}\n  </head>`)
}

export default function i18nPlugin() {
  const translations = {}
  let outDir = 'dist'
  let isBuild = false

  // Render a page template (with {{placeholders}}) for one language
  function renderPage(templateHtml, lang, pagePath) {
    const otherLang = LANGUAGES.find((l) => l !== lang)
    const t = {
      ...translations[lang],
      // Language switch points to the same page in the other language
      'lang.switch.href': localizedPath(pagePath, otherLang),
      'lang.switch.hreflang': otherLang,
    }
    let html = localizeLinks(templateHtml, lang)
    html = replacePlaceholders(html, t)
    html = stripHreflangLinks(html)
    html = addHreflangLinks(html, pagePath)
    return html
  }

  // Match a request URL (without query/hash) to a page + language
  function matchRequest(url) {
    const path = url.split(/[?#]/)[0].replace(/index\.html$/, '')
    const withSlash = path.endsWith('/') ? path : `${path}/`
    for (const lang of LANGUAGES) {
      for (const page of PAGES) {
        if (withSlash === localizedPath(page.urlPath, lang)) return { page, lang }
      }
    }
    return null
  }

  return {
    name: 'vite-plugin-i18n',

    configResolved(config) {
      outDir = config.build.outDir || 'dist'
      isBuild = config.command === 'build'
      for (const lang of LANGUAGES) translations[lang] = loadTranslations(lang)
    },

    // Dev: serve every page in every language from its source template
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const match = matchRequest(req.url || '')
        if (!match) return next()

        // Re-read translations so JSON edits show up without restarting
        for (const lang of LANGUAGES) translations[lang] = loadTranslations(lang)

        const source = readFileSync(resolve(__dirname, match.page.sourceFile), 'utf-8')
        const html = renderPage(source, match.lang, match.page.urlPath)

        server.transformIndexHtml(req.url, html).then((transformed) => {
          res.setHeader('Content-Type', 'text/html')
          res.end(transformed)
        }).catch(next)
      })
    },

    // Build: leave {{placeholders}} intact so closeBundle can render each
    // language from the same built template (with hashed asset URLs).
    // Dev: pages are already rendered by the middleware above.

    closeBundle() {
      // Vite also calls closeBundle when the dev server closes or restarts
      if (!isBuild) return
      const distPath = resolve(__dirname, outDir)

      for (const page of PAGES) {
        const builtPath = resolve(distPath, page.sourceFile)
        if (!existsSync(builtPath)) {
          console.warn(`[i18n] Built page not found at: ${builtPath}`)
          continue
        }
        const template = readFileSync(builtPath, 'utf-8')

        for (const lang of LANGUAGES) {
          const urlPath = localizedPath(page.urlPath, lang)
          let html = renderPage(template, lang, page.urlPath)

          // Asset paths relative to the page's folder depth
          const depth = urlPath.split('/').filter(Boolean).length
          if (depth > 0) {
            const rel = '../'.repeat(depth)
            html = html.replace(/(href|src)="\/assets\//g, `$1="${rel}assets/`)
            html = html.replace(/(href|src)="\/favicon\//g, `$1="${rel}favicon/`)
          }

          const targetDir = resolve(distPath, urlPath.slice(1))
          mkdirSync(targetDir, { recursive: true })
          writeFileSync(resolve(targetDir, 'index.html'), html)
          console.log(`[i18n] Generated ${urlPath}index.html`)
        }
      }

      // Built subpage templates (dist/src/pages/...) still contain placeholders
      const srcDir = resolve(distPath, 'src')
      if (existsSync(srcDir)) rmSync(srcDir, { recursive: true, force: true })
    },
  }
}
