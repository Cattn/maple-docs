import { readFile, writeFile } from 'node:fs/promises';
import { io } from 'socket.io-client';

const CLIENT_ID = 'YOUR_CLIENT_ID';
const API = 'https://api.maple.music';
const FILE = new URL('tokens.json', import.meta.url);

const sleep = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

async function post(path, body) {
	const response = await fetch(`${API}/api/auth${path}`, {
		method: 'POST',
		body: new URLSearchParams({ client_id: CLIENT_ID, ...body })
	});
	return response.json();
}

async function load() {
	return readFile(FILE, 'utf8').then(JSON.parse, () => ({}));
}

async function save(scope, reply) {
	const tokens = await load();
	tokens[scope] = {
		access: reply.access_token,
		refresh: reply.refresh_token,
		expires: Date.now() + reply.expires_in * 1000
	};
	await writeFile(FILE, JSON.stringify(tokens));
	return reply.access_token;
}

async function link(scope) {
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
		if (reply.access_token) return save(scope, reply);
		if (reply.error === 'slow_down') wait += 5;
		else if (reply.error === 'expired_token') return link(scope);
		else if (reply.error !== 'authorization_pending') throw new Error(reply.error_description);
	}
}

export async function getToken(permissions, renew = false) {
	const scope = `offline_access ${permissions}`.trim();
	const { [scope]: saved } = await load();
	if (!saved) return link(scope);
	if (!renew && saved.expires > Date.now() + 60_000) return saved.access;

	const reply = await post('/oauth2/token', {
		grant_type: 'refresh_token',
		refresh_token: saved.refresh
	});
	if (reply.access_token) return save(scope, reply);
	if (reply.error === 'invalid_grant') return link(scope);
	throw new Error(reply.error_description);
}

export async function connect(permissions) {
	const socket = io(API, { autoConnect: false, transports: ['websocket'] });
	let renew = false;

	async function open() {
		const token = await getToken(permissions, renew);
		renew = false;
		socket.io.opts.extraHeaders = { authorization: `Bearer ${token}` };
		socket.connect();
	}

	function retry() {
		if (!socket.active) sleep(5).then(open).catch(retry);
	}

	socket.on('connect_error', (error) => {
		renew = error.message.includes('Invalid session');
		retry();
	});
	socket.on('disconnect', (reason) => {
		if (reason !== 'io client disconnect') retry();
	});

	await open();
	return socket;
}
