class ThemeState {
	isDark = $state(false);

	constructor() {
		if (typeof document !== 'undefined') {
			this.isDark = document.documentElement.classList.contains('dark');
		}
	}

	toggle() {
		if (typeof document === 'undefined') return;
		this.isDark = !this.isDark;
		document.documentElement.classList.toggle('dark', this.isDark);
		localStorage.setItem('theme', this.isDark ? 'dark' : 'light');
	}
}

export const theme = new ThemeState();
