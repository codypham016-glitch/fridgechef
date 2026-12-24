// Checks the settings that a release needs. EAS and Vercel run it with every build:
// - a production build for the stores stops when one is missing
// - the live website stops only without a database, and warns about the rest
// Run `npm run check:release` to check your own shell the way the stores are checked.
const { env } = process;
const store = process.argv.includes('--strict') || env.EAS_BUILD_PROFILE === 'production';
const website = env.VERCEL_ENV === 'production';

if (!store && !website) {
  console.log('Release settings are only checked for production builds.');
  process.exit(0);
}

const isPublicUrl = (value) => {
  try {
    const { protocol, hostname } = new URL(value);
    return protocol === 'https:' && !/^(localhost|127\.|10\.|192\.168\.)/.test(hostname);
  } catch {
    return false;
  }
};
const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && !/example\./.test(value);

const database = [
  ['EXPO_PUBLIC_SUPABASE_URL', isPublicUrl, 'the https address of the production Supabase project'],
  ['EXPO_PUBLIC_SUPABASE_ANON_KEY', (value) => value.length > 20, 'its anon or publishable key'],
];
const rest = [
  ['EXPO_PUBLIC_SITE_URL', isPublicUrl, 'the https address of the website'],
  ['EXPO_PUBLIC_LEGAL_NAME', (value) => value.length > 1, 'who runs the app, as in the stores'],
  ['EXPO_PUBLIC_SUPPORT_EMAIL', isEmail, 'an address for support that is read'],
  ...(store && !website
    ? [['EAS_PROJECT_ID', (value) => value.length > 20, 'printed by eas init']]
    : []),
];

const problems = (settings) =>
  settings
    .filter(([name, isGood]) => !isGood(env[name]?.trim() ?? ''))
    .map(([name, , meaning]) => `  ${name}: ${meaning}`);

// A key that skips all access rules must never be bundled into the app.
const secret = Object.entries(env)
  .filter(([name, value]) => name.startsWith('EXPO_PUBLIC_') && isSecret(value))
  .map(([name]) => `  ${name} holds a secret key. Remove it, and replace the key in Supabase`);

function isSecret(value) {
  if (/^(sb_secret_|sk-ant-)/.test(value)) return true;
  try {
    return JSON.parse(atob(value.split('.')[1])).role === 'service_role';
  } catch {
    return false;
  }
}

const errors = [...secret, ...problems(store ? [...database, ...rest] : database)];
const warnings = store ? [] : problems(rest);
if (warnings.length)
  console.warn(`Not set yet, so the public pages are incomplete:\n${warnings.join('\n')}`);
if (errors.length) {
  console.error(`This release can't be built yet. Set:\n${errors.join('\n')}`);
  process.exit(1);
}
console.log('Release settings look complete.');
