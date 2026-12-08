// Admin-only light/dark theme. The value lives on <html data-admin-theme>,
// so portalled UI (popovers, dialogs, tooltips) inherits it as well.

export const ADMIN_THEME_KEY = "adminTheme:v1";
export const ADMIN_THEME_ATTR = "data-admin-theme";

// Runs before first paint on a full load of any admin page, so a dark-theme
// user never sees a white flash. Mirrors resolveAdminTheme below.
export const ADMIN_THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${ADMIN_THEME_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("${ADMIN_THEME_ATTR}",t)}catch(e){}})();`;

export function resolveAdminTheme() {
	try {
		const stored = localStorage.getItem(ADMIN_THEME_KEY);
		if (stored === "light" || stored === "dark") return stored;
	} catch {
		// storage unavailable: fall through to the OS preference
	}
	return window.matchMedia("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
}
