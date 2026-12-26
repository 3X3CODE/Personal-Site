<script lang="ts">
	import { onDestroy } from 'svelte';
	import { discord } from '../lib/discord.svelte.ts';
	//import { reveal } from '../lib/reveal.ts';
	//import LanguageBar from '../lib/LanguageBar.svelte';

	onDestroy(() => {
		discord.destroy();
	});

	let statusColor: Record<string, string> = {
		online: '#00ff1d',
		dnd: '#ff0800',
		idle: '#ff9900',
		invisible: '#767e8b'
	};
</script>

<div
		class="relative min-h-dvh w-full h-auto overflow-x-clip bg-neutral-950 text-neutral-100">
	<div class="pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh transform-gpu overflow-hidden" aria-hidden="true">
		<img
				src="https://plus.unsplash.com/premium_photo-1674478876962-6703253531c4?q=80&w=1032&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
				alt=""
				class="h-full w-full scale-110 object-cover blur-lg saturate-150 brightness-110"
		/>

		<div class="absolute inset-0 bg-neutral-950/25"></div>
	</div>
	<!--<BottomParticles count={50} minSize={1} maxSize={8} /> -->
	<div class="relative z-10 grid min-h-dvh w-full grid-cols-1 gap-6 text-neutral-100 antialiased lg:grid-cols-2">
	<div class="p-6 flex flex-col bg-white/12 backdrop-blur-lg backdrop-saturate-180 border border-white/35 rounded-2xl mx-4 lg:ml-6 lg:mr-0 my-2">
		<!-- hero left -->
		<p class="pl-1 font-mono text-neutral-950">> exec.init();</p>
		<p class="m-0 font-sans text-5xl sm:text-7xl lg:text-[90px] break-all min-w-0 leading-[1.2] tracking-tight text-neutral-950">EXEC</p>
		<p class="m-0 font-sans text-4xl sm:text-7xl lg:text-[90px] break-all min-w-0 leading-[1.2] tracking-tight bg-clip-text text-transparent bg-linear-to-r from-[#ffdefd] via-[#ddff00]  to-[#00484f]">FLITASHY</p>
		<p class="pl-1 font-mono">> exec <span class="text-purple-200">--whoami</span></p>
		<p class="pl-1 font-mono text-lime-300 mb-5">[*] A cool guy who makes cool projects.</p>
		<p class="pl-1 font-mono">> ls <span class="text-purple-200">--links</span></p>
        <p class="pl-1 font-mono text-lime-300 mb-5">
            [*]
            <a href="https://github.com/3X3CODE" target="_blank" rel="noopener noreferrer" class="underline hover:text-white">github</a>
            <a href="https://discord.com/users/1044631490165755914" target="_blank" rel="noopener noreferrer" class="underline hover:text-white">discord</a>
            <a href="https://www.fiverr.com/flitashy_19" target="_blank" rel="noopener noreferrer" class="underline hover:text-white">fiverr</a>
        </p>
		<p class="pl-1 font-mono">> projects <span class="text-purple-200">--list</span></p>
		<p class="pl-1 font-mono text-lime-300 mb-5">[*] Among Us Mods, ESP32 Component Tester, nRF52840 Music Player, 16 bit computer</p>
		<p class="pl-1 font-mono">> skills <span class="text-purple-200">--list</span></p>
		<p class="pl-1 font-mono text-lime-300 mb-5">[*] C#, Svelte, TypeScript, TailwindCSS</p>
		<p class="pl-1 font-mono mb-2">> learn <span class="text-purple-200">--more</span></p>
		<div class="grid w-full grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 h-auto min-h-[50px]">
			<button class="rounded-xl border-2 bg-[#ffdefd] border-white text-md text-black">Programming</button>
			<button class="rounded-xl border-2 bg-[#ddff00] border-white text-md text-black">Arting</button>
			<button class="rounded-xl border-2 bg-[#00484f] border-white text-md text-black">Contact Me</button>
		</div>
	</div>
	<div class="flex flex-col gap-4 px-4 py-2 lg:grid lg:grid-rows-2 lg:px-6">
		<!-- hero right -->
		<div
				class="min-w-0 overflow-hidden rounded-[20px] border border-b-3 border-purple-600"
				style="background-color: rgba(10, 10, 10, 0.85);"
		>
			<!-- discord profile -->
			<div class="relative h-24 w-full shrink-0 overflow-hidden border-b border-neutral-800 bg-neutral-950 p-2 lg:h-28">
				<div class="h-full w-full rounded-lg border-2 border-purple-400 bg-linear-to-r from-black via-purple-600 to-purple-400"></div>
			</div>

			<div class="relative flex h-full flex-col px-4 pb-3 pt-1 lg:px-3 lg:pb-2">
				<div
						class="relative z-20 -mt-17 h-24 w-24 shrink-0 overflow-hidden rounded-full border-6 border-neutral-950 bg-neutral-800 shadow-2xl ring-2 ring-purple-400 lg:absolute lg:-top-14 lg:left-12 lg:mt-0 lg:h-30 lg:w-30"
				>
					{#if discord.avatarUrl}
						<img
								src={discord.avatarUrl}
								alt={discord.displayName ?? 'Discord avatar'}
								class="h-full w-full rounded-full object-cover"
						/>
					{/if}
				</div>

				<!-- Name, username, and status row -->
				<div
						class="mt-1.5 flex w-full min-w-0 flex-col gap-2 lg:mt-0 lg:grid lg:min-h-[40px] lg:grid-cols-[10.5rem_minmax(0,1fr)_auto] lg:items-center lg:gap-6 lg:pt-2"
				>
					<div class="hidden lg:block" aria-hidden="true"></div>

					<div class="flex min-w-0 flex-wrap items-baseline gap-2.5 pl-1 lg:pl-2">
						<h1
								class="min-w-0 truncate text-xl leading-tight font-bold tracking-tight lg:text-2xl"
								style="color-scheme: dark; color: #fafafa;"
						>
							{discord.displayName}
						</h1>
						<span
								class="min-w-0 truncate font-mono text-xs lg:text-sm"
								style="color-scheme: dark; color: #a3a3a3;"
						>
					{discord.username}
				</span>
					</div>

					<div class="flex min-w-0 flex-wrap items-center gap-1.5 pl-1 lg:flex-nowrap lg:justify-self-end lg:pl-0 lg:pr-2">
						{#if discord.statusText}
							<div
									class="inline-flex max-w-full items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-950/60 px-2.5 py-1 lg:max-w-[180px]"
							>
						<span class="truncate font-mono text-xs" style="color-scheme: dark; color: #d4d4d8;">
							{discord.statusText}
						</span>
							</div>
						{/if}
						<div
								class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-950/60 px-2.5 py-1"
						>
					<span
							class="h-2.5 w-2.5 shrink-0 rounded-full"
							style:background-color={statusColor[discord.status]}
					></span>
							<span class="truncate font-mono text-xs" style="color-scheme: dark; color: #d4d4d8;">
						{discord.status.toUpperCase()}
					</span>
						</div>
					</div>
				</div>

				<!-- Divider / About Me / Activity -->
				<div class="w-full min-w-0 px-1 pt-1 lg:mt-3 lg:px-4 lg:pt-2">
					<div class="my-1.5 h-[2px] w-full bg-neutral-800 lg:my-2"></div>
					<div class="grid w-full grid-cols-2 gap-4">
						<div class="min-w-0">
							<h2 class="text-sm font-semibold lg:text-lg" style="color-scheme: dark; color: #fafafa;">ABOUT ME</h2>
							<p class="font-mono text-sm" style="color-scheme: dark; color: #a3a3a3;">Programmer</p>
							<p class="font-mono text-sm" style="color-scheme: dark; color: #a3a3a3;">Artist</p>
							<p class="font-mono text-sm" style="color-scheme: dark; color: #a3a3a3;">Electronics Hobbyist</p>
						</div>
						<div class="min-w-0">
							<h2 class="text-sm font-semibold lg:text-lg" style="color-scheme: dark; color: #fafafa;">ACTIVITY</h2>
							<p class="font-mono text-sm" style="color-scheme: dark; color: #a3a3a3;">Gazing upon the stars</p>
						</div>
					</div>
				</div>
			</div>
		</div>
		<div class="overflow-hidden rounded-[20px] border border-b-3 bg-neutral-950 border-lime-400">
			<!-- git wrapped -->
			<img
					src="https://git-wrapped.com/api/github/wrapped-card?username=3X3CODE&theme=0"
					alt="Git Wrapped stats"
					class="block max-h-full max-w-full object-contain"
					loading="lazy"
			/>
		</div>
	</div>
</div>
	<!--<div class="relative z-10 bg-neutral-950 min-h-dvh w-full antialiased grid grid-cols-1 gap-0 px-6 py-2">
		<div use:reveal={{ anim: 'bounce-up' }} class="p-6 h-full grid grid-cols-2 gap-6 overflow-hidden">
			<div class="h-full w-full flex flex-col">
                <h1 class="text-3xl mb-10 text-lime-500">Programming</h1>
				<p class="font-mono">insert eye-opening paragraph</p>
				<div class="mt-auto h-[150px] grid grid-cols-4 gap-2">
					<div class="h-full w-full border-neutral-500 border rounded-2xl border-t-5 overflow-hidden"></div>
					<div class="h-full w-full border-neutral-500 border rounded-2xl border-t-5 overflow-hidden"></div>
					<div class="h-full w-full border-neutral-500 border rounded-2xl border-t-5 overflow-hidden"></div>
					<div class="h-full w-full border-neutral-500 border rounded-2xl border-t-5 overflow-hidden"></div>
				</div>
			</div>
			<div use:reveal={{ anim: 'right' }} class="h-full w-full">
				<LanguageBar username="3X3CODE" minPercent={0.5}/>
			</div>
		</div>
	</div>-->
</div>