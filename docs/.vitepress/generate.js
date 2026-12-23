import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { strToU8, zipSync } from 'fflate';

const site = 'https://docs.maple.music';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const language = (path) => path.split('.').pop();

const about =
	'Maple is an open source music app (https://play.maple.music). A Maple app is a separate program that links to a Maple account, like a speaker, a remote, a status display or a game mod. These are the docs for making one.';

const facts = [
	'There is no client secret and no redirect URL. Linking always uses the OAuth device flow, and `offline_access` must be in `scope`.',
	"If the app is only for its maker, suggest a personal token from the app's page in Maple. It starts with `maple_`, goes in the same `Authorization: Bearer` header, never expires, and needs no linking or refreshing. In the starter it goes in \`token.env\`. Never write it into code.",
	'Never use browser JavaScript to call the API. Requests and sockets from a web page are refused. Use Node.js or another server, desktop, mobile or device runtime.',
	'Every token refresh returns a new refresh token. Save it immediately. Reusing an old one after 5 minutes unlinks every copy of the app on that account.',
	'The real-time API is Socket.IO v4, not plain WebSocket. Use a Socket.IO client library, with the `websocket` transport and an `Authorization: Bearer` header.',
	'Send `peer:register` after every connect, including reconnects, and send the current state again.',
	'Maple silently ignores an invalid `connect:state`. If a device shows nothing playing, check that every field is present and every track has `id`, `title`, `artist`, `album` and `duration`.',
	'Apps bring their own audio. Maple never sends songs to an app, and apps cannot transfer songs, manage friends or change account settings.',
	'Only ask for the permissions the app uses. They must also be turned on for the app at https://play.maple.music/developers.',
	'In JavaScript, start from the starter project and import from `maple.js` instead of writing the linking code again. In other languages, port `maple.js`.'
];

function page(link) {
	const name = link === '/' ? 'index' : link.slice(1);
	const source = read(`docs/${name}.md`).replace(/^---\n[\s\S]*?\n---\n/, '');
	return { name, url: `${site}/${name}.md`, source: source.trim() };
}

function toMarkdown({ source }, include) {
	return source
		.replace(/^<<< \.\.\/(\S+).*$/gm, (_, path) => include(path))
		.replace(/^::: (\w+).*$/gm, (_, kind) => `**${kind[0].toUpperCase()}${kind.slice(1)}:**`)
		.replace(/^:::$/gm, '')
		.replace(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g, '[$2]($1)')
		.replace(/\]\(\/([^)]*)\)/g, (_, path) => `](${site}/${path})`)
		.replace(/\n{3,}/g, '\n\n');
}

const code = (path) => `\`\`\`${language(path)}\n${read(path).trim()}\n\`\`\``;

function summary({ source }) {
	const text = source.split('\n').find((line) => /^[A-Z]/.test(line)) ?? '';
	return text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

export function generate(sidebar) {
	const output = {};
	const starter = readdirSync(join(root, 'starter')).filter((name) => /\.(js|json)$/.test(name));
	const extras = { 'token.env': 'token.env', gitignore: '.gitignore' };
	const files = [...starter.map((name) => [name, name]), ...Object.entries(extras)].map(
		([from, to]) => [`maple-starter/${to}`, strToU8(read(`starter/${from}`))]
	);
	output['starter.zip'] = zipSync(Object.fromEntries(files), { mtime: new Date('2026-01-01') });

	const list = facts.map((fact) => `- ${fact}`).join('\n');
	const groups = sidebar.map(({ text, items }) => {
		const lines = items.map((item) => {
			const entry = page(item.link);
			return `- [${item.text}](${entry.url}): ${summary(entry)}`;
		});
		return `## ${text}\n\n${lines.join('\n')}`;
	});
	output['llms.txt'] = `# Maple apps

> ${about}

For everything in one file, use ${site}/llms-full.txt. It includes every page, the starter project and the exact types.

## Get these right

${list}

${groups.join('\n\n')}

## Code

- [Everything in one file](${site}/llms-full.txt): All pages, the starter project and the types
- [Starter project](${site}/starter.zip): Node.js files that link, connect and run a speaker, a remote and more
- [Maple API types](https://raw.githubusercontent.com/Cattn/Maple/main/api/types/connect.ts): Connect states, commands and queries in Maple's source
- [Maple API tests](https://raw.githubusercontent.com/Cattn/Maple/main/api/tests/apps.test.ts): Working examples of nearly everything an app can do

## Optional

- [Maple source code](https://github.com/Cattn/Maple): The API is in \`api/\`, and the web app is in \`src/\`
`;

	const include = (path) =>
		path.startsWith('starter/')
			? `(See \`${path.slice(8)}\` under "Starter project" below.)`
			: code(path);
	const pages = sidebar.flatMap(({ items }) => items.map(({ link }) => page(link)));
	const shown = ['maple.js', ...starter.filter((name) => name !== 'maple.js')];
	output['llms-full.txt'] = `# Maple apps: complete docs

> ${about}

This file has every page of ${site}, the starter project and the exact types.

## Get these right

${list}

## Where to look

- To write JavaScript, copy the files under "Starter project" and edit \`app.js\`.
- For exact fields, use the types in the "Reference" page.
- If the docs don't answer something, read Maple's source, listed at the end of the "Reference" page. Replace \`github.com/Cattn/Maple/blob/main\` with \`raw.githubusercontent.com/Cattn/Maple/main\` to get plain text.

${pages.map((entry) => `---\n\nSource: ${entry.url}\n\n${toMarkdown(entry, include)}`).join('\n\n')}

---

# Starter project

These files are in ${site}/starter.zip. Paste a personal token after \`MAPLE_TOKEN=\` in \`token.env\`, then run \`npm install\` and \`npm start\`. To link other people's accounts instead, leave \`token.env\` empty and paste the client ID at the top of \`maple.js\`.

${shown.map((name) => `## ${name}\n\n${code(`starter/${name}`)}`).join('\n\n')}
`;
	for (const entry of pages) output[`${entry.name}.md`] = `${toMarkdown(entry, code)}\n`;
	return output;
}

export function generatedFiles(sidebar) {
	const types = { md: 'text/markdown', txt: 'text/plain', zip: 'application/zip' };
	return {
		name: 'maple-generated-files',
		configureServer(server) {
			server.middlewares.use((request, response, next) => {
				const name = request.url.slice(1).split('?')[0];
				const type = types[language(name)];
				const asPage = name.endsWith('.md') && request.headers['sec-fetch-dest'] === 'script';
				const content = type && !asPage && generate(sidebar)[name];
				if (!content) return next();
				response.setHeader('Content-Type', `${type}; charset=utf-8`);
				response.end(content);
			});
		}
	};
}

export function writeFiles(sidebar, outDir) {
	for (const [name, content] of Object.entries(generate(sidebar))) {
		writeFileSync(join(outDir, name), content);
	}
}
