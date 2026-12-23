import { connect } from './maple.js';

const [name, type = 'toggle'] = process.argv.slice(2);

const socket = await connect({
	scopes: ['connect:remote'],
	device: { name: 'My remote', capabilities: { control: false } }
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
