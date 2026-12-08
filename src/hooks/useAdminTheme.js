"use client";

import { useCallback, useEffect, useState } from "react";
import {
	ADMIN_THEME_ATTR,
	ADMIN_THEME_KEY,
	resolveAdminTheme,
} from "@/lib/admin-theme";

/**
 * Owns the admin theme while an admin route is mounted. Applies the stored
 * (or OS) theme to <html> and removes it on unmount, so a client-side
 * navigation from admin back to the public site lands on the light site.
 */
export default function useAdminTheme() {
	// "light" matches the server render; the real value is read after mount.
	const [theme, setTheme] = useState("light");

	useEffect(() => {
		const root = document.documentElement;
		const initial = resolveAdminTheme();
		root.setAttribute(ADMIN_THEME_ATTR, initial);
		// Read after mount on purpose: reading during render would make the
		// client's first pass disagree with the server's.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		setTheme(initial);
		return () => root.removeAttribute(ADMIN_THEME_ATTR);
	}, []);

	const toggleTheme = useCallback(() => {
		setTheme((current) => {
			const next = current === "dark" ? "light" : "dark";
			document.documentElement.setAttribute(ADMIN_THEME_ATTR, next);
			try {
				localStorage.setItem(ADMIN_THEME_KEY, next);
			} catch {
				// non-persistent is fine
			}
			return next;
		});
	}, []);

	return { theme, toggleTheme };
}
