"use client";

import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import BlogNotificationToast from "@/components/admin/blog/BlogNotificationToast";
import ContactDetailPanel from "@/components/admin/contacts/ContactDetailPanel";
import ContactsList from "@/components/admin/contacts/ContactsList";
import { fetchContacts } from "@/lib/admin-firestore";
import { auth, db } from "@/lib/firebase";
import { describeFirestoreError } from "@/lib/firebase-errors";

export default function ContactsPage() {
	const [contacts, setContacts] = useState([]);
	const [fetchError, setFetchError] = useState(null);
	const [loading, setLoading] = useState(true);
	const [selectedContact, setSelectedContact] = useState(null);
	const [notification, setNotification] = useState(null);

	useEffect(() => {
		let cancelled = false;

		fetchContacts()
			.then((data) => {
				if (!cancelled) {
					setContacts(data);
					setLoading(false);
				}
			})
			.catch((error) => {
				if (!cancelled) {
					console.error("Error fetching contacts:", error);
					setFetchError(
						describeFirestoreError(
							error,
							"Could not load contacts. Check connection and try again.",
						),
					);
					setLoading(false);
				}
			});

		return () => {
			cancelled = true;
		};
	}, []);

	const showNotification = (message, type = "error") => {
		setNotification({ message, type });
		setTimeout(() => setNotification(null), 5000);
	};

	const handleStatusChange = async (contactId, newStatus) => {
		try {
			await updateDoc(doc(db, "contacts", contactId), { status: newStatus });
			setContacts((prev) =>
				prev.map((c) => (c.id === contactId ? { ...c, status: newStatus } : c)),
			);
			setSelectedContact((prev) =>
				prev?.id === contactId ? { ...prev, status: newStatus } : prev,
			);
		} catch (error) {
			console.error("Error updating contact status:", error);
			showNotification(
				describeFirestoreError(error, "Failed to update status."),
			);
		}
	};

	const handleSelect = (contact) => {
		setSelectedContact(contact);
		// Auto-mark as read when opened for the first time.
		if (contact.status === "new" || !contact.status) {
			handleStatusChange(contact.id, "read");
		}
	};

	const handleResendAdminEmail = async (contactId) => {
		try {
			const current = auth.currentUser;
			if (!current) throw new Error("Your session has expired. Sign in again.");
			const token = await current.getIdToken();
			const response = await fetch("/api/admin/contacts/resend", {
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ contactId }),
			});
			if (!response.ok) {
				const payload = await response.json().catch(() => ({}));
				throw new Error(payload?.message || "Failed to resend email.");
			}
			showNotification("Admin email resent.", "success");
		} catch (error) {
			console.error("Error resending admin email:", error);
			showNotification(error.message || "Failed to resend email.");
		}
	};

	const handleDelete = async (contactId) => {
		if (!confirm("Are you sure you want to delete this contact?")) return;

		try {
			await deleteDoc(doc(db, "contacts", contactId));
			setContacts((prev) => prev.filter((c) => c.id !== contactId));
			if (selectedContact?.id === contactId) {
				setSelectedContact(null);
			}
		} catch (error) {
			console.error("Error deleting contact:", error);
			showNotification(
				describeFirestoreError(error, "Failed to delete contact."),
			);
		}
	};

	if (loading) {
		return (
			<output
				className="flex items-center justify-center min-h-[40vh] w-full"
				aria-live="polite"
			>
				<span className="sr-only">Loading contacts</span>
				<div
					className="animate-spin rounded-full h-12 w-12 border-2 border-gray-200 border-t-primary"
					aria-hidden
				/>
			</output>
		);
	}

	return (
		<div>
			<BlogNotificationToast
				notification={notification}
				onDismiss={() => setNotification(null)}
			/>
			<h1 className="sr-only">Contacts</h1>
			<div className="mb-8">
				<p className="text-gray-600">Manage contact form submissions</p>
			</div>

			{fetchError && (
				<div
					className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:text-red-400"
					role="alert"
				>
					{fetchError}
				</div>
			)}

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<ContactsList
					contacts={contacts}
					selectedContact={selectedContact}
					onSelect={handleSelect}
					onDelete={handleDelete}
				/>
				<ContactDetailPanel
					contact={selectedContact}
					onClose={() => setSelectedContact(null)}
					onStatusChange={handleStatusChange}
					onDelete={handleDelete}
					onResendAdminEmail={handleResendAdminEmail}
				/>
			</div>
		</div>
	);
}
