import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { io } from 'socket.io-client';

const CLIENT_ID = 'PASTE_YOUR_CLIENT_ID';
const API = 'https://api.maple.music';
const TOKENS = new URL('tokens.json', import.meta.url);
const TOKEN_FILE = fileURLToPath(new URL('token.env', import.meta.url));

if (existsSync(TOKEN_FILE)) process.loadEnvFile(TOKEN_FILE);
const PERSONAL_TOKEN = process.env.MAPLE_TOKEN;

const sleep = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

async function post(path, body) {
	const response = await fetch(`${API}/api/auth${path}`, {
		method: 'POST',
		body: new URLSearchParams({ client_id: CLIENT_ID, ...body })
	});
	return response.json();
}

async function loadTokens() {
	return readFile(TOKENS, 'utf8').then(JSON.parse, () => ({}));
}

async function saveTokens(scope, reply) {
	const tokens = await loadTokens();
	tokens[scope] = {
		access: reply.access_token,
		refresh: reply.refresh_token,
		expires: Date.now() + reply.expires_in * 1000
	};
	await writeFile(TOKENS, JSON.stringify(tokens));
	return reply.access_token;
}

async function link(scope) {
	if (CLIENT_ID === 'PASTE_YOUR_CLIENT_ID') {
		throw new Error('Paste a personal token in token.env, or your client ID in maple.js.');
	}
	const code = await post('/device/code', { scope });
	if (!code.device_code) throw new Error(`Maple refused to link: ${code.error_description}`);
	console.log(`Open ${code.verification_uri_complete} and choose Allow.`);

	let wait = code.interval;
	while (true) {
		await sleep(wait);
		const reply = await post('/oauth2/token', {
			grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
			device_code: code.device_code
		});
		if (reply.access_token) return saveTokens(scope, reply);
		if (reply.error === 'slow_down') wait += 5;
		else if (reply.error === 'expired_token') return link(scope);
		else if (reply.error === 'access_denied') throw new Error('You chose Deny.');
		else if (reply.error !== 'authorization_pending') throw new Error(reply.error_description);
	}
}

async function getToken(scopes, renew) {
	if (PERSONAL_TOKEN) return PERSONAL_TOKEN;
	const scope = ['offline_access', ...scopes].join(' ');
	const { [scope]: saved } = await loadTokens();
	if (!saved) return link(scope);
	if (!renew && saved.expires > Date.now() + 60_000) return saved.access;

	const reply = await post('/oauth2/token', {
		grant_type: 'refresh_token',
		refresh_token: saved.refresh
	});
	if (reply.access_token) return saveTokens(scope, reply);
	if (reply.error === 'invalid_grant') return link(scope);
	throw new Error(reply.error_description);
}

export async function request(path, { scopes = [], ...options } = {}) {
	const send = async (renew) =>
		fetch(`${API}${path}`, {
			...options,
			headers: { ...options.headers, authorization: `Bearer ${await getToken(scopes, renew)}` }
		});
	const response = await send(false);
	return response.status === 401 ? send(true) : response;
}

function deviceId(name) {
	const hash = createHash('sha256').update(name).digest('hex');
	const parts = [hash.slice(0, 8), hash.slice(8, 12), `8${hash.slice(13, 16)}`];
	return [...parts, `8${hash.slice(17, 20)}`, hash.slice(20, 32)].join('-');
}

export async function connect({ scopes, device, onReady }) {
	const socket = io(API, { autoConnect: false, transports: ['websocket'] });
	let renew = false;

	async function open() {
		const token = await getToken(scopes, renew);
		renew = false;
		socket.io.opts.extraHeaders = { authorization: `Bearer ${token}` };
		socket.connect();
	}

	function retry() {
		if (!socket.active) sleep(5).then(open).catch(retry);
	}

	socket.on('connect_error', (error) => {
		renew = error.message.includes('Invalid session');
		if (renew && PERSONAL_TOKEN) return console.error('Maple refused your personal token.');
		retry();
	});
	socket.on('disconnect', (reason) => {
		if (reason !== 'io client disconnect') retry();
	});
	socket.on('connect', async () => {
		if (device) {
			const registration = { id: deviceId(device.name), protocol: 1, ...device };
			const reply = await socket.emitWithAck('peer:register', registration);
			if (!reply.ok) throw new Error(reply.error);
		}
		onReady?.();
	});

	await open();
	return socket;
}
