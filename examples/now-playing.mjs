import { io } from 'socket.io-client';

const socket = io('https://api.maple.music', {
	transports: ['websocket'],
	extraHeaders: { authorization: `Bearer ${process.env.MAPLE_TOKEN}` }
});

socket.on('listening', ({ listening }) => {
	const song = listening.current;
	console.log(song?.playing ? `${song.title} by ${song.artist}` : 'Nothing playing');
});

socket.on('connect_error', (error) => console.error(error.message));
