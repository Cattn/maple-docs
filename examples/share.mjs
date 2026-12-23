import { randomUUID } from 'node:crypto';
import { io } from 'socket.io-client';

const socket = io('https://api.maple.music', {
	transports: ['websocket'],
	extraHeaders: { authorization: `Bearer ${process.env.MAPLE_TOKEN}` }
});

const playbackId = randomUUID();
const startedAt = Date.now();
const position = () => (Date.now() - startedAt) / 1000;

socket.on('connect', async () => {
	const reply = await socket.emitWithAck('playbackStart', {
		playbackId,
		title: 'Night Drive',
		artist: 'Paper Lanterns',
		album: 'After Hours',
		duration: 214,
		position: position(),
		discord: true
	});
	console.log(reply.ok ? 'Sharing Night Drive. Press Ctrl+C to stop.' : reply.error);
});

setInterval(() => {
	socket.emit('playbackUpdate', { playbackId, playing: true, position: position(), discord: true });
}, 30_000);

socket.on('connect_error', (error) => console.error(error.message));
