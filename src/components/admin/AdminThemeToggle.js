"use client";

import { Moon, Sun } from "lucide-react";

export default function AdminThemeToggle({ theme, onToggle, className = "" }) {
	const isDark = theme === "dark";
	const label = isDark ? "Switch to light theme" : "Switch to dark theme";
	const Icon = isDark ? Sun : Moon;

	return (
		<button
			type="button"
			onClick={onToggle}
			aria-label={label}
			title={label}
			className={`inline-flex items-center justify-center w-9 h-9 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${className}`}
		>
			<Icon
				className="w-[18px] h-[18px]"
				strokeWidth={1.75}
				aria-hidden="true"
			/>
		</button>
	);
}
