import AdminLayout from "@/components/admin/AdminLayout";
import { AuthProvider } from "@/context/AuthContext";
import { ADMIN_THEME_SCRIPT } from "@/lib/admin-theme";

export const metadata = {
	title: "Admin - DSN Enterprises",
	robots: {
		index: false,
		follow: false,
	},
};

export default function AdminRootLayout({ children }) {
	return (
		<>
			{/* Sets the stored theme before first paint so dark mode never flashes
			    white on a full page load. Static string, no user input. */}
			<script
				// biome-ignore lint/security/noDangerouslySetInnerHtml: static inline theme bootstrap
				dangerouslySetInnerHTML={{ __html: ADMIN_THEME_SCRIPT }}
			/>
			<AuthProvider>
				<AdminLayout>{children}</AdminLayout>
			</AuthProvider>
		</>
	);
}
