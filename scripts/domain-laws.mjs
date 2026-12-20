import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
import ts from 'typescript'
import {buildReview} from './federal-review.mjs'
import {projectReview} from './federal-web.mjs'

// Warriorfund's local adoption. The WALE catalog is a reference, never a grant.
export function checkTypes(root, files) {
  const config = ts.getParsedCommandLineOfConfigFile(resolve(root, 'tsconfig.json'), {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic(diagnostic) { throw new Error(String(diagnostic.messageText)) }
  })
  if (config.errors.length) throw new Error('TS-001: invalid tsconfig')
  const {options} = config
  if (!options.strict) throw new Error('TS-001: strict checking is required')
  if (options.strictNullChecks === false) throw new Error('TS-002: strict null checks are required')
  if (options.noCheck) throw new Error('TS-007: type checks disabled')
  const checked = new Set(config.fileNames.map(file => resolve(file)))
  for (const file of files) {
    if (/\.(?:[cm]?ts|tsx)$/.test(file) && !checked.has(resolve(root,file))) {
      throw new Error('TS-007: outside type checking: ' + file)
    }
  }
}

export function checkNext(config) {
  if (config.typescript?.ignoreBuildErrors) throw new Error('NEXT-043: ignored build errors')
  if (config.reactStrictMode === false) throw new Error('REACT-014: Strict Mode disabled')
  // Every value in Next's env option is public, even without a NEXT_PUBLIC_ prefix.
  const env = config.env ?? {}
  if (Object.keys(env).some(key => key !== 'NEXT_PUBLIC_WF_HOSTED') ||
      !['0','1'].includes(env.NEXT_PUBLIC_WF_HOSTED)) {
    throw new Error('NEXT-013: unreviewed public configuration')
  }
}

export function checkFiles(files) {
  for (const file of files) {
    if (/(^|\/)(\.private\/|\.ssh\/|\.envrc(?:\.|$)|\.env(?!\.example$)(?:\.|$))/i.test(file) ||
        /(^|\/)id_(?:rsa|dsa|ecdsa|ed25519|xmss)(?:_sk)?$/i.test(file) ||
        /\.(?:pem|key|p12|pfx|db|sqlite3?)(?:[-.].*)?$/i.test(file)) {
      throw new Error('BOUNDARY: private data or credentials in the index')
    }
  }
}

export function checkProjection(expected, raw) {
  let actual
  try { actual = JSON.parse(raw) } catch { throw new Error('RULES: invalid browser projection') }
  if (!isDeepStrictEqual(expected, actual)) {
    throw new Error('RULES: stale browser guidance. Review the sources and run node scripts/federal-web.mjs')
  }
}

export async function verifyLaws(files) {
  checkFiles(files)
  checkTypes(process.cwd(), files)
  checkNext((await import('../next.config.mjs')).default)
  for (const [name, data] of Object.entries(projectReview(buildReview()))) {
    const path = 'lib/federal-' + name + '.generated.json'
    checkProjection(data, readFileSync(path, 'utf8'))
  }
}
