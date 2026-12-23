import { connect } from './maple.js';

const songs = [
	{ id: '1', title: 'Night Drive', artist: 'Paper Lanterns', album: 'After Hours', duration: 214 },
	{ id: '2', title: 'Glass Coast', artist: 'Mira Vale', album: 'Tidelines', duration: 187 },
	{ id: '3', title: 'Static Bloom', artist: 'The Low Suns', album: 'Static Bloom', duration: 241 }
];
const player = { index: 0, playing: false, volume: 70, position: 0, changedAt: Date.now() };

const commands = {
	toggle: () => update({ playing: !player.playing }),
	play: () => update({ playing: true }),
	pause: () => update({ playing: false }),
	next: () => skip(1),
	previous: () => skip(-1),
	seek: ({ position }) => update({ position }),
	volume: ({ volume }) => update({ volume })
};

const socket = await connect({
	scopes: ['connect:device'],
	device: {
		name: 'My speaker',
		capabilities: { control: true, commands: ['seek', 'volume'] }
	},
	onReady() {
		console.log('My speaker is in Maple Connect.');
		sendState();
	}
});

socket.on('connect:command', ({ from, command }, reply) => {
	commands[command.type](command);
	reply({ ok: true });
	const song = songs[player.index].title;
	console.log(`${from.name}: ${command.type} → ${player.playing ? 'playing' : 'paused'} ${song}`);
});

function currentPosition() {
	if (!player.playing) return player.position;
	const elapsed = (Date.now() - player.changedAt) / 1000;
	return Math.min(player.position + elapsed, songs[player.index].duration);
}

function update(changes) {
	Object.assign(player, { position: currentPosition(), changedAt: Date.now() }, changes);
	sendState();
}

function skip(step) {
	update({ index: (player.index + step + songs.length) % songs.length, position: 0 });
}

function sendState() {
	const track = songs[player.index];
	socket.emit('connect:state', {
		track,
		playing: player.playing,
		position: currentPosition(),
		duration: track.duration,
		volume: player.volume,
		shuffle: false,
		loop: 'all',
		source: { type: 'custom', label: 'My speaker' },
		queue: songs.slice(player.index + 1)
	});
}
