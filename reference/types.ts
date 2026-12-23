type Scope = 'listening:read' | 'listening:write' | 'connect:device' | 'connect:remote';

type Reply = { ok: true } | { ok: false; error: string };

interface Person {
	id: string;
	username: string;
	name: string | null;
	pfp: string | null;
	listeningVisibility?: 'public' | 'private';
	listening?: Listening;
}

interface Listening {
	current: {
		title: string;
		artist: string;
		album: string;
		duration: number | null;
		playing: boolean;
		position: number;
		playbackRate: number;
		artwork: string | null;
	} | null;
	lastPlayed: {
		title: string;
		artist: string;
		album: string;
		duration: number | null;
		playedAt: string | null;
		artwork: string | null;
	} | null;
}

interface PlaybackStart {
	playbackId: string;
	title: string;
	artist: string;
	album: string;
	duration?: number | null;
	playing?: boolean;
	position?: number;
	playbackRate?: number;
	discord: boolean;
}

interface PlaybackUpdate {
	playbackId: string;
	playing: boolean;
	position: number;
	playbackRate?: number;
	duration?: number | null;
	discord: boolean;
}

interface PlaybackStop {
	playbackId: string;
}

interface Registration {
	id: string;
	name: string;
	trackCount?: number;
	capabilities?: {
		control: boolean;
		commands?: Command['type'][];
		library?: boolean;
	};
	protocol?: number;
}

type RegisterReply = { ok: true; id: string } | { ok: false; error: string };

interface Device {
	id: string;
	name: string;
	deviceType: 'desktop' | 'mobile' | 'app';
	trackCount?: number;
	capabilities: {
		receive: boolean;
		control: boolean;
		commands?: Command['type'][];
		library?: boolean;
	};
	protocol: number;
	app?: { clientId: string; name: string; icon: string | null };
}

interface Track {
	id: string;
	title: string;
	artist: string;
	album: string;
	duration: number;
	artwork?: string;
}

interface State {
	track: Track | null;
	playing: boolean;
	position: number;
	duration: number;
	shuffle: boolean;
	loop: 'off' | 'all' | 'one';
	volume: number;
	source: { type: string; id?: string; label?: string };
	queue: Track[];
}

interface DeviceState {
	deviceId: string;
	state: State | null;
	age: number;
}

type CollectionKind = 'playlist' | 'album' | 'library';

type Command =
	| { type: 'toggle' }
	| { type: 'play' }
	| { type: 'pause' }
	| { type: 'next' }
	| { type: 'previous' }
	| { type: 'seek'; position: number }
	| { type: 'volume'; volume: number }
	| { type: 'shuffle'; enabled: boolean }
	| { type: 'loop'; mode: 'off' | 'all' | 'one' }
	| { type: 'playIndex'; index: number }
	| { type: 'playCollection'; kind: CollectionKind; id?: string; trackId?: string };

interface Collection {
	kind: CollectionKind;
	id: string;
	name: string;
	subtitle: string;
	count: number;
}

type Query =
	| { type: 'library' }
	| { type: 'albums'; offset: number; limit: number }
	| { type: 'collection'; kind: CollectionKind; id?: string; offset: number; limit: number }
	| { type: 'artwork'; items: { kind: 'playlist' | 'album' | 'track'; id: string }[] };

type QueryResult =
	| { type: 'library'; playlists: Collection[]; albumCount: number; trackCount: number }
	| { type: 'albums'; items: Collection[]; offset: number; total: number }
	| {
			type: 'collection';
			collection: Collection;
			tracks: Track[];
			offset: number;
			total: number;
	  }
	| { type: 'artwork'; artwork: Record<string, string | null> };

type QueryReply = { ok: true; result: QueryResult } | { ok: false; error: string };
