import { randomUUID } from 'node:crypto';
import { connect } from './maple.js';

const playbackId = randomUUID();
const startedAt = Date.now();
const position = () => (Date.now() - startedAt) / 1000;

const socket = await connect({
	scopes: ['listening:write'],
	async onReady() {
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
	}
});

setInterval(() => {
	socket.emit('playbackUpdate', { playbackId, playing: true, position: position(), discord: true });
}, 30_000);
