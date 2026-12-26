export type DiscordPresenceStatus = 'online' | 'dnd' | 'idle' | 'invisible';

export interface LanyardActivity {
	id: string;
	name: string;
	type: number; // 0 = Playing, 1 = Streaming, 2 = Listening, 3 = Watching, 4 = Custom Status, 5 = Competing
	state?: string | null;
	details?: string | null;
}

interface LanyardUser {
	id: string;
	username: string;
	global_name: string | null;
	avatar: string | null;
	discriminator?: string;
}

interface LanyardResponse {
	success: boolean;
	data: {
		discord_user: LanyardUser;
		discord_status: 'online' | 'idle' | 'dnd' | 'offline';
		activities: LanyardActivity[];
	};
}

function normalizeStatus(
	raw: LanyardResponse['data']['discord_status'] | undefined
): DiscordPresenceStatus {
	if (raw === 'online' || raw === 'dnd' || raw === 'idle') {
		return raw;
	}
	return 'invisible';
}

function getAvatarUrl(user: LanyardUser): string {
	if (user.avatar) {
		const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
		return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`;
	}

	const index =
		user.discriminator && user.discriminator !== '0'
			? Number(user.discriminator) % 5
			: Number((BigInt(user.id) >> 22n) % 6n);
	return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

export class DiscordPresence {
	isLoading = $state(true);
	displayName = $state<string | null>(null);
	username = $state<string | null>(null);
	avatarUrl = $state<string | null>(null);
	statusText = $state<string | null>(null);
	activity = $state<string | null>(null);
	status = $state<DiscordPresenceStatus>('invisible');

	private readonly userId: string;
	private pollTimer: ReturnType<typeof setInterval> | null = null;

	constructor(userId: string, pollIntervalMs = 30_000) {
		this.userId = userId;
		void this.refresh();

		if (typeof window !== 'undefined' && pollIntervalMs > 0) {
			this.pollTimer = setInterval(() => {
				void this.refresh();
			}, pollIntervalMs);
		}
	}

	async refresh(): Promise<void> {
		try {
			const res = await fetch(`https://api.lanyard.rest/v1/users/${this.userId}`);
			if (!res.ok) {
				throw new Error(`Lanyard request failed with status ${res.status}`);
			}

			const json = (await res.json()) as LanyardResponse;
			if (!json.success || !json.data) {
				throw new Error('Lanyard returned unsuccessful payload');
			}

			const { discord_user, discord_status, activities } = json.data;

			this.displayName = discord_user.global_name ?? discord_user.username;
			this.username = discord_user.username;
			this.avatarUrl = getAvatarUrl(discord_user);
			this.status = normalizeStatus(discord_status);

			const customStatus = activities.find((item) => item.type === 4);
			this.statusText = customStatus?.state ?? null;

			// Pick the first non-custom activity (game, Spotify, coding app, etc.)
			const currentActivity = activities.find((item) => item.type !== 4);
			if (currentActivity) {
				this.activity = currentActivity.details
					? `${currentActivity.name} — ${currentActivity.details}`
					: currentActivity.name;
			} else {
				this.activity = null;
			}
		} catch (err) {
			console.error('Failed to load Discord presence from Lanyard:', err);
		} finally {
			this.isLoading = false;
		}
	}

	destroy(): void {
		if (this.pollTimer) {
			clearInterval(this.pollTimer);
			this.pollTimer = null;
		}
	}
}

export const discord = new DiscordPresence('1044631490165755914');
