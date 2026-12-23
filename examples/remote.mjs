import { io } from 'socket.io-client';

const socket = io('https://api.maple.music', {
	transports: ['websocket'],
	extraHeaders: { authorization: `Bearer ${process.env.MAPLE_TOKEN}` }
});

const [name, type = 'toggle'] = process.argv.slice(2);

socket.on('connect', () => {
	socket.emit('peer:register', {
		id: '8a1d6f0b-2f5c-4c0e-8d57-6b1f0e9a4c22',
		name: 'My remote',
		capabilities: { control: false },
		protocol: 1
	});
});

socket.once('peer:devices', async (devices) => {
	const target = devices.find((device) => device.name === name);
	if (target) {
		const reply = await socket.emitWithAck('connect:command', {
			targetDeviceId: target.id,
			command: { type }
		});
		console.log(reply.ok ? `Sent ${type} to ${name}.` : reply.error);
	} else {
		const states = await socket.emitWithAck('connect:sync');
		for (const device of devices.filter(({ capabilities }) => capabilities.control)) {
			const state = states.find(({ deviceId }) => deviceId === device.id)?.state;
			console.log(`${device.name}: ${state?.track?.title ?? 'nothing playing'}`);
		}
	}
	socket.disconnect();
});

socket.on('connect_error', (error) => console.error(error.message));
