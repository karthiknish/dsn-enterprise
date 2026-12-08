export function getContactStatusColor(status) {
	switch (status) {
		case "new":
			return "bg-blue-100 text-blue-800 dark:bg-blue-300/15 dark:text-blue-300";
		case "read":
			return "bg-primary/10 text-primary dark:bg-secondary/15 dark:text-secondary";
		case "contacted":
			return "bg-yellow-100 text-yellow-800 dark:text-yellow-400";
		case "resolved":
			return "bg-success-100 text-success-800 dark:text-success-400";
		default:
			return "bg-gray-100 text-gray-800";
	}
}

export const CONTACT_STATUSES = ["new", "read", "contacted", "resolved"];

export function previewContactMessage(msg) {
	if (!msg || typeof msg !== "string") return ",";
	const t = msg.trim();
	if (t.length <= 80) return t;
	return `${t.slice(0, 80)}…`;
}
