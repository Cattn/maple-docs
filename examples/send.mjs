import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import { parseBuffer } from 'music-metadata';
import webrtc from 'node-datachannel/polyfill';
import { io } from 'socket.io-client';

Object.assign(globalThis, webrtc);
const { Peer } = (await import('peerjs')).default;

const API = 'https://api.maple.music';
const CHUNK = 16 * 1024;
const WINDOW = 256 * 1024;

const path = process.argv[2];
const bytes = await readFile(path);
const { common, format } = await parseBuffer(bytes);
const track = {
	id: randomUUID(),
	title: common.title ?? basename(path, extname(path)),
	artist: common.artist ?? '',
	album: common.album ?? '',
	year: common.year ?? 0,
	genre: common.genre?.[0],
	fileName: basename(path),
	duration: format.duration ?? 0,
	trackNumber: common.track?.no ?? 0,
	disk: common.disk?.no ?? 0,
	ext: extname(path).slice(1)
};

const socket = io(API, {
	transports: ['websocket'],
	extraHeaders: { authorization: `Bearer ${process.env.MAPLE_TOKEN}` }
});

const ask = (event, body) => socket.timeout(10_000).emitWithAck(event, body);
let peer;

socket.on('connect', async () => {
	await ask('peer:register', {
		id: 'e2c9a7b4-60d5-4f7f-8a35-0b6d1c9e2f58',
		name: 'My downloader',
		protocol: 1
	});
	const file = { name: track.fileName, size: bytes.length, type: `audio/${track.ext}` };
	const reply = await ask('peer:offer', { file });
	console.log(reply.ok ? `Sending ${track.title}. Check Maple.` : reply.error);
	if (!reply.ok) process.exit(1);
});

socket.on('peer:decision', ({ accepted }) => {
	if (!accepted) console.log('It was declined.');
});

socket.on('peer:connect', ({ transferId }) => {
	peer = new Peer(`${transferId}-sender`, {
		host: new URL(API).hostname,
		port: 443,
		path: '/peerjs',
		secure: true
	});
	peer.on('error', () => ask('peer:finish', { transferId, outcome: 'failed' }));
	peer.on('open', () => {
		const connection = peer.connect(transferId, { reliable: true, serialization: 'binary' });
		connection.on('open', () => send(connection, transferId));
	});
});

socket.on('peer:ended', ({ reason }) => {
	console.log(reason === 'completed' ? `Sent ${track.title}.` : `It ended: ${reason}.`);
	peer?.destroy();
	process.exit();
});

function send(connection, transferId) {
	let offset = 0;

	connection.on('data', (message) => {
		if (message.type !== 'ack') return;
		while (offset < bytes.length && offset + CHUNK - message.nextOffset <= WINDOW) {
			const chunk = new Uint8Array(bytes.subarray(offset, offset + CHUNK));
			connection.send({ type: 'chunk', offset, bytes: chunk.buffer });
			offset += chunk.length;
		}
		if (message.nextOffset === bytes.length) {
			const sha256 = createHash('sha256').update(bytes).digest('hex');
			connection.send({ type: 'end', sha256 });
		}
	});

	connection.send({
		type: 'start',
		transferId,
		size: bytes.length,
		chunkSize: CHUNK,
		sendWindow: WINDOW,
		track
	});
}

socket.on('connect_error', (error) => console.error(error.message));
