import { connect } from './maple.js';

const socket = await connect({ scopes: ['listening:read'] });

socket.on('listening', ({ listening }) => {
	const song = listening.current;
	console.log(song?.playing ? `${song.title} by ${song.artist}` : 'Nothing playing');
});
