import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = 'https://docs.maple.music';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const language = (path) => path.split('.').pop().replace('mjs', 'js');

const about =
	'Maple is an open source music app (https://play.maple.music). A Maple app is a separate program that links to a Maple account, like a speaker, a remote, a status display or a game mod. These are the docs for making one.';

const facts = [
	'There is no client secret and no redirect URL. Linking always uses the OAuth device flow, and `offline_access` must be in `scope`.',
	"If the app is only for its maker, suggest a personal token from the app's page in Maple. It starts with `maple_`, goes in the same `Authorization: Bearer` header, never expires, and needs no linking or refreshing. The examples read it from `MAPLE_TOKEN`. Never write it into code.",
	'Never use browser JavaScript to call the API. Requests and sockets from a web page are refused. Use Node.js or another server, desktop, mobile or device runtime.',
	'Every token refresh returns a new refresh token. Save it immediately. Reusing an old one after 5 minutes unlinks every copy of the app on that account.',
	'The real-time API is Socket.IO v4, not plain WebSocket. Use a Socket.IO client library, with the `websocket` transport and an `Authorization: Bearer` header.',
	'Send `peer:register` after every connect, including reconnects, and send the current state again.',
	'Maple silently ignores an invalid `connect:state`. If a device shows nothing playing, check that every field is present and every track has `id`, `title`, `artist`, `album` and `duration`.',
	'Maple sends an app audio files only with `transfer:receive`, over PeerJS and never over HTTP. Without it, apps bring their own audio. Apps cannot manage friends or change account settings.',
	'Two permissions do nothing alone: `transfer:automatic` needs `transfer:receive`, and `transfer:add` needs `transfer:send`.',
	"Load files and settings before calling `io()`. If anything is awaited between `io()` and `socket.on('connect')`, the event can be missed.",
	'Only ask for the permissions the app uses. They must also be turned on for the app at https://play.maple.music/developers.',
	'In JavaScript, start from the files under "Examples". They use a personal token. To link other people\'s accounts, use `link.mjs` as it is instead of writing the linking code again. In other languages, port it.'
];

function page(link) {
	const name = link === '/' ? 'index' : link.slice(1);
	const source = read(`docs/${name}.md`).replace(/^---\n[\s\S]*?\n---\n/, '');
	return { name, url: `${site}/${name}.md`, source: source.trim() };
}

function toMarkdown({ source }, include) {
	return source
		.replace(/^<<< \.\.\/([^\s{]+).*$/gm, (_, path) => include(path))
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
	const examples = readdirSync(join(root, 'examples'));
	const output = {};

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

For everything in one file, use ${site}/llms-full.txt. It includes every page, the examples and the exact types.

## Get these right

${list}

${groups.join('\n\n')}

## Code

- [Everything in one file](${site}/llms-full.txt): All pages, the examples and the types
- [Maple API types](https://raw.githubusercontent.com/Cattn/Maple/main/api/types/connect.ts): Connect states, commands and queries in Maple's source
- [Maple API tests](https://raw.githubusercontent.com/Cattn/Maple/main/api/tests/apps.test.ts): Working examples of nearly everything an app can do

## Optional

- [Maple source code](https://github.com/Cattn/Maple): The API is in \`api/\`, and the web app is in \`src/\`
`;

	const include = (path) =>
		path.startsWith('examples/')
			? `(See \`${path.slice(9)}\` under "Examples" below.)`
			: code(path);
	const pages = sidebar.flatMap(({ items }) => items.map(({ link }) => page(link)));
	output['llms-full.txt'] = `# Maple apps: complete docs

> ${about}

This file has every page of ${site}, the examples and the exact types.

## Get these right

${list}

## Where to look

- To write JavaScript, start from the closest file under "Examples".
- For exact fields, use the types in the "Reference" page.
- If the docs don't answer something, read Maple's source, listed at the end of the "Reference" page. Replace \`github.com/Cattn/Maple/blob/main\` with \`raw.githubusercontent.com/Cattn/Maple/main\` to get plain text.

${pages.map((entry) => `---\n\nSource: ${entry.url}\n\n${toMarkdown(entry, include)}`).join('\n\n')}

---

# Examples

Each file works by itself, except that \`link.mjs\` is a helper for linking other people's accounts. Run \`npm install socket.io-client\` (for \`receive.mjs\` and \`send.mjs\`, also \`peerjs node-datachannel music-metadata\`), put a personal token in \`.env\` as \`MAPLE_TOKEN\`, then run \`node --env-file=.env speaker.mjs\`.

${examples.map((name) => `## ${name}\n\n${code(`examples/${name}`)}`).join('\n\n')}
`;
	for (const entry of pages) output[`${entry.name}.md`] = `${toMarkdown(entry, code)}\n`;
	return output;
}

export function generatedFiles(sidebar) {
	const types = { md: 'text/markdown', txt: 'text/plain' };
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
