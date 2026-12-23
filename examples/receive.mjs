import { createHash } from 'node:crypto';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import webrtc from 'node-datachannel/polyfill';
import { io } from 'socket.io-client';

Object.assign(globalThis, webrtc);
const { Peer } = (await import('peerjs')).default;

const API = 'https://api.maple.music';

await mkdir('songs', { recursive: true });
const saved = new Set((await readdir('songs')).map((name) => name.split('.')[0]));
const peers = new Map();
let queue = [];

const socket = io(API, {
	transports: ['websocket'],
	extraHeaders: { authorization: `Bearer ${process.env.MAPLE_TOKEN}` }
});

const ask = (event, body) => socket.timeout(90_000).emitWithAck(event, body);

socket.on('connect', async () => {
	const reply = await ask('peer:register', {
		id: 'b7a1f1de-1c53-4b0e-9d0a-5e0c3c1f7a44',
		name: 'My speaker',
		capabilities: { control: true, receive: true, commands: ['continue', 'enqueue'] },
		protocol: 1
	});
	console.log(reply.ok ? 'Play something on My speaker in Maple.' : reply.error);
	sendState();
});

socket.on('connect:command', ({ command }, reply) => {
	if (command.type === 'continue') queue = [command.snapshot.current, ...command.snapshot.queue];
	else if (command.type === 'enqueue') queue.push(...command.tracks);
	else return reply({ ok: false, error: 'This only saves songs.' });
	reply({ ok: true, result: { matched: true, missing: 0 } });
	sendState();
	requestSongs();
});

async function requestSongs() {
	const trackIds = queue.map(({ id }) => id).filter((id) => !saved.has(id));
	if (!trackIds.length) return;
	const reply = await ask('peer:request', { trackIds: trackIds.slice(0, 5) });
	if (!reply.ok) console.error(reply.error);
}

socket.on('peer:incoming', async ({ id: transferId, file, batch }) => {
	const reply = await ask('peer:respond', { transferId, accepted: true });
	if (!reply.ok) return console.error(reply.error);

	const peer = new Peer({ host: new URL(API).hostname, port: 443, path: '/peerjs', secure: true });
	peers.set(transferId, peer);
	peer.on('open', (peerId) => ask('peer:ready', { transferId, peerId }));
	peer.on('error', () => ask('peer:finish', { transferId, outcome: 'failed' }));
	peer.on('connection', async (connection) => {
		const song = await receive(connection, transferId, file.size).catch(() => null);
		await ask('peer:finish', { transferId, outcome: song ? 'completed' : 'failed' });
		if (song) console.log(`Saved ${song.title} by ${song.artist}`);
		if (song && (!batch || batch.index === batch.count - 1)) requestSongs();
	});
});

socket.on('peer:ended', ({ transferId }) => {
	peers.get(transferId)?.destroy();
	peers.delete(transferId);
});

function receive(connection, transferId, size) {
	return new Promise((resolve, reject) => {
		const hash = createHash('sha256');
		const chunks = [];
		let track;
		let received = 0;
		let confirmed = 0;

		function confirm() {
			confirmed = received;
			connection.send({ type: 'ack', nextOffset: received });
		}

		connection.on('close', () => reject(new Error('The connection closed.')));
		connection.on('data', async (message) => {
			if (message.type === 'start') {
				if (message.transferId !== transferId) return reject(new Error('Not the right song.'));
				track = message.track;
				confirm();
			} else if (message.type === 'chunk') {
				const bytes = new Uint8Array(message.bytes);
				hash.update(bytes);
				chunks.push(bytes);
				received += bytes.length;
				if (received === size || received - confirmed >= 65_536) confirm();
			} else if (message.type === 'end') {
				if (hash.digest('hex') !== message.sha256) return reject(new Error('It arrived damaged.'));
				await writeFile(`songs/${track.id}.${track.ext}`, Buffer.concat(chunks));
				saved.add(track.id);
				resolve(track);
			}
		});
	});
}

function sendState() {
	const [track = null, ...upcoming] = queue;
	socket.emit('connect:state', {
		track,
		playing: false,
		position: 0,
		duration: track?.duration ?? 0,
		volume: 100,
		shuffle: false,
		loop: 'off',
		source: { type: 'custom' },
		queue: upcoming.slice(0, 50)
	});
}

socket.on('connect_error', (error) => console.error(error.message));
