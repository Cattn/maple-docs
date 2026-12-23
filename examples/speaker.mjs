import { io } from 'socket.io-client';

const socket = io('https://api.maple.music', {
	transports: ['websocket'],
	extraHeaders: { authorization: `Bearer ${process.env.MAPLE_TOKEN}` }
});

const songs = [
	{ id: '1', title: 'Night Drive', artist: 'Paper Lanterns', album: 'After Hours', duration: 214 },
	{ id: '2', title: 'Glass Coast', artist: 'Mira Vale', album: 'Tidelines', duration: 187 }
];
let current = 0;
let playing = false;
let position = 0;
let updatedAt = Date.now();

socket.on('connect', async () => {
	const reply = await socket.emitWithAck('peer:register', {
		id: '3f0c1c7e-5b0e-4a53-9f43-2f1b7a5d8c10',
		name: 'My speaker',
		capabilities: { control: true },
		protocol: 1
	});
	console.log(reply.ok ? 'My speaker is in Maple Connect.' : reply.error);
	sendState();
});

socket.on('connect:command', ({ command }, reply) => {
	if (playing) position += (Date.now() - updatedAt) / 1000;

	if (command.type === 'toggle') playing = !playing;
	if (command.type === 'play') playing = true;
	if (command.type === 'pause') playing = false;
	if (command.type === 'next') skip(1);
	if (command.type === 'previous') skip(-1);

	console.log(`${command.type} → ${playing ? 'playing' : 'paused'} ${songs[current].title}`);
	reply({ ok: true });
	sendState();
});

socket.on('connect_error', (error) => console.error(error.message));

function skip(step) {
	current = (current + step + songs.length) % songs.length;
	position = 0;
}

function sendState() {
	updatedAt = Date.now();
	socket.emit('connect:state', {
		track: songs[current],
		playing,
		position,
		duration: songs[current].duration,
		volume: 100,
		shuffle: false,
		loop: 'off',
		source: { type: 'custom' },
		queue: []
	});
}
