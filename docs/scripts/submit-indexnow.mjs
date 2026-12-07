// Submits docs.canopyapi.co URLs to IndexNow (https://www.indexnow.org/).
// Reads the verification key from docs/public/<key>.txt (or INDEXNOW_KEY) and
// pulls the live URL list from sitemap-index.xml unless explicit URLs are
// passed on the command line.
//
// Usage:
//   node scripts/submit-indexnow.mjs              # submit all sitemap URLs
//   node scripts/submit-indexnow.mjs --dry-run    # print payload without POSTing
//   node scripts/submit-indexnow.mjs /ai/mcp ...  # submit specific paths/URLs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE_URL = 'https://docs.canopyapi.co'
const HOST = new URL(SITE_URL).host
const SITEMAP_URL = `${SITE_URL}/sitemap-index.xml`
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'
const MAX_URLS_PER_REQUEST = 10_000
const KEY_FILE_PATTERN = /^[a-f0-9]{32}\.txt$/i

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = path.join(root, 'public')

function readKey() {
  if (process.env.INDEXNOW_KEY) {
    let key = process.env.INDEXNOW_KEY.trim()
    if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
      throw new Error(
        'INDEXNOW_KEY must be 8-128 alphanumeric or hyphen characters'
      )
    }
    return key
  }

  let matches = fs
    .readdirSync(publicDir)
    .filter((name) => KEY_FILE_PATTERN.test(name))
    .filter((name) => {
      let stem = name.slice(0, -4)
      let content = fs.readFileSync(path.join(publicDir, name), 'utf8').trim()
      return content === stem
    })

  if (matches.length !== 1) {
    throw new Error(
      `Expected exactly 1 IndexNow key file in public/, found ${matches.length}`
    )
  }
  return matches[0].slice(0, -4)
}

function decodeXmlEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
}

function extractLocs(xml) {
  let urls = []
  for (let match of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
    urls.push(decodeXmlEntities(match[1].trim()))
  }
  return urls
}

async function fetchText(url) {
  let response = await fetch(url, {
    headers: { 'user-agent': 'canopy-api-docs-indexnow' },
  })
  if (!response.ok) {
    throw new Error(`GET ${url} failed with HTTP ${response.status}`)
  }
  return response.text()
}

async function fetchSitemapUrls(sitemapUrl) {
  let xml = await fetchText(sitemapUrl)
  let locs = extractLocs(xml)
  if (!/<sitemapindex\b/i.test(xml)) return locs

  let urls = []
  for (let childUrl of locs) {
    let childXml = await fetchText(childUrl)
    urls.push(...extractLocs(childXml))
  }
  return urls
}

function normalizeUrls(rawUrls) {
  let seen = new Set()
  let urls = []
  for (let raw of rawUrls) {
    let url = raw.startsWith('/') ? `${SITE_URL}${raw}` : raw
    let parsed = new URL(url)
    if (parsed.host !== HOST) {
      throw new Error(`URL does not belong to ${HOST}: ${url}`)
    }
    if (!seen.has(parsed.href)) {
      seen.add(parsed.href)
      urls.push(parsed.href)
    }
  }
  return urls
}

async function verifyLiveKey(
  keyLocation,
  key,
  { attempts = 5, delayMs = 3000 } = {}
) {
  let lastError = ''
  for (let attempt = 1; attempt <= attempts; attempt++) {
    let response = await fetch(keyLocation, {
      headers: { 'user-agent': 'canopy-api-docs-indexnow' },
    })
    if (response.ok) {
      let body = (await response.text()).trim()
      if (body === key) return
      lastError = `content mismatch at ${keyLocation}`
    } else {
      lastError = `HTTP ${response.status} from ${keyLocation}`
    }
    if (attempt < attempts) {
      await new Promise((resolve) => setTimeout(resolve, delayMs))
    }
  }
  throw new Error(
    `IndexNow key verification failed after ${attempts} attempts (${lastError}). ` +
      'Make sure the key file is deployed to production before submitting.'
  )
}

async function main() {
  let args = process.argv.slice(2)
  let dryRun = args.includes('--dry-run')
  let explicitUrls = args.filter((arg) => arg !== '--dry-run')

  let key = readKey()
  let keyLocation = `${SITE_URL}/${key}.txt`
  let rawUrls =
    explicitUrls.length > 0 ? explicitUrls : await fetchSitemapUrls(SITEMAP_URL)
  let urlList = normalizeUrls(rawUrls)

  if (urlList.length === 0) {
    throw new Error('No URLs found to submit to IndexNow')
  }

  let payload = { host: HOST, key, keyLocation, urlList }
  if (dryRun) {
    console.log(JSON.stringify(payload, null, 2))
    console.log(`Dry run: ${urlList.length} URL(s) ready for IndexNow`)
    return
  }

  await verifyLiveKey(keyLocation, key)

  for (let i = 0; i < urlList.length; i += MAX_URLS_PER_REQUEST) {
    let batch = urlList.slice(i, i + MAX_URLS_PER_REQUEST)
    let response = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key, keyLocation, urlList: batch }),
    })
    if (response.status !== 200 && response.status !== 202) {
      let text = await response.text()
      throw new Error(
        `IndexNow submission failed with HTTP ${response.status}: ${text}`
      )
    }
    console.log(
      `Submitted ${batch.length} URL(s) to IndexNow (HTTP ${response.status})`
    )
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
