#!/usr/bin/env node
/**
 * Terminal AI Copilot. Uses the same provider layer and prompt as the in-browser bar
 * (src/lib/ai), loaded through Node's built-in TypeScript type stripping.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(rootDir); // the AI layer and history resolve paths from the project root

const { getAiProvider, modifyPage, generateNewPage, pingProvider } = await import('../src/lib/ai/index.ts');
const { pushHistorySnapshot, popHistorySnapshot } = await import('../src/lib/history.ts');

const c = { red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', blue: '\x1b[34m', cyan: '\x1b[36m', bold: '\x1b[1m', reset: '\x1b[0m' };
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const pagesDir = path.join(rootDir, 'src', 'content', 'pages');

function help() {
  console.log(`
${c.bold}${c.blue}Agency Framework - AI Copilot${c.reset}
Prompt the configured AI provider (AI_PROVIDER=gemini|claude) to edit page content and layout.

${c.bold}Usage:${c.reset}
  npm run ai:prompt "Your instruction here"
  npm run ai:prompt -- --page=about "Add a rich text section about our history"

${c.bold}Options:${c.reset}
  --page=<slug>         Page to modify (default: home)
  --provider=<id>       Override AI_PROVIDER for this run (gemini | claude)
  --new=<slug>          Create a new page from the prompt
  --title="<Title>"     Title for the new page (with --new)
  --undo                Restore the page's previous version from the undo stack
  --list                List pages and their sections
  --status              Check the provider's key and model with a test request
`);
}

function fail(message) {
  console.error(`${c.red}${message}${c.reset}`);
  process.exit(1);
}

const args = process.argv.slice(2);
const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const has = (name) => args.includes(`--${name}`);

if (args.length === 0 || has('help') || args.includes('-h')) {
  help();
  process.exit(0);
}

if (has('list')) {
  const files = fs.existsSync(pagesDir) ? fs.readdirSync(pagesDir).filter((f) => f.endsWith('.json')) : [];
  console.log(`\n${c.bold}Pages:${c.reset}`);
  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'));
    const flow = data.sections?.map((s) => s.discriminant).join(' -> ') || 'no sections';
    console.log(`- ${c.green}${f.replace('.json', '')}${c.reset} (${data.title || 'Untitled'}): ${flow}`);
  }
  console.log('');
  process.exit(0);
}

let provider;
try {
  provider = getAiProvider(flag('provider'));
} catch (err) {
  fail(err.message);
}
const tag = `${c.blue}[${provider.label}]${c.reset}`;

function requireKey() {
  if (!provider.isConfigured()) {
    fail(`[!] ${provider.keyEnv} is missing. Set it in .env (see .env.example), or pick another provider with AI_PROVIDER.`);
  }
}

if (has('status')) {
  requireKey();
  console.log(`${c.yellow}Checking ${provider.label} (${provider.model})...${c.reset}`);
  try {
    const reply = await pingProvider(provider);
    console.log(`${c.green}[✓] Connected to ${provider.label}. Model: ${provider.model}${c.reset}`);
    console.log(`Response: ${reply}`);
  } catch (err) {
    fail(`[!] ${provider.label} connection failed: ${err.message}`);
  }
  process.exit(0);
}

const newSlug = flag('new');
const slug = newSlug || flag('page') || 'home';
if (!SLUG.test(slug)) fail(`Invalid page slug "${slug}". Use lowercase letters, numbers and dashes.`);
const pagePath = path.join(pagesDir, `${slug}.json`);

if (has('undo')) {
  if (!fs.existsSync(pagePath)) fail(`Page not found: ${slug}`);
  const snapshot = popHistorySnapshot(slug);
  if (!snapshot) fail(`No previous versions of "${slug}" to restore.`);
  fs.writeFileSync(pagePath, JSON.stringify(snapshot.content, null, 2), 'utf8');
  console.log(`${c.green}[✓] Restored "${slug}" to before: "${snapshot.prompt}" (${snapshot.remaining} older step(s) left)${c.reset}`);
  process.exit(0);
}

const userPrompt = args.filter((a) => !a.startsWith('--')).join(' ').trim();
if (!userPrompt) fail('Please provide a prompt instruction.');
requireKey();

try {
  if (newSlug) {
    if (fs.existsSync(pagePath)) fail(`Page "${slug}" already exists. Use --page=${slug} to modify it.`);
    console.log(`\n${tag} Generating new page '${c.green}${slug}${c.reset}' with ${c.yellow}${provider.model}${c.reset}...`);
    const page = await generateNewPage({ userPrompt, title: flag('title') || slug, slug, provider });
    fs.mkdirSync(pagesDir, { recursive: true });
    fs.writeFileSync(pagePath, JSON.stringify(page, null, 2), 'utf8');
    console.log(`${c.green}[✓] Created ${path.relative(rootDir, pagePath)}${c.reset}`);
    console.log(`Sections: ${page.sections.map((s) => s.discriminant).join(' -> ')}`);
  } else {
    if (!fs.existsSync(pagePath)) fail(`Page not found: ${slug}. Use --list to see pages, or --new to create one.`);
    const currentContent = JSON.parse(fs.readFileSync(pagePath, 'utf8'));
    console.log(`\n${tag} Reading '${c.green}${slug}${c.reset}' with ${c.yellow}${provider.model}${c.reset}`);
    console.log(`Current flow: ${currentContent.sections?.map((s) => s.discriminant).join(' -> ')}`);
    console.log(`Instruction: "${c.bold}${userPrompt}${c.reset}"`);

    const result = await modifyPage({ currentContent, userPrompt, provider });
    const historyCount = pushHistorySnapshot(slug, currentContent, userPrompt);
    fs.writeFileSync(pagePath, JSON.stringify(result.page, null, 2), 'utf8');

    console.log(`\n${c.green}[✓] Page '${slug}' updated.${c.reset}`);
    console.log(`${c.bold}New flow:${c.reset} ${result.page.sections.map((s) => s.discriminant).join(' -> ')}`);
    console.log(`${c.cyan}Summary:${c.reset}\n${result.summary}`);
    console.log(`Undo: npm run ai:prompt -- --page=${slug} --undo  (${historyCount} step(s) stored)`);
  }
} catch (err) {
  fail(`Error from ${provider.label}: ${err.message}`);
}
