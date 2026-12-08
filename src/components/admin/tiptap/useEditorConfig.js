"use client";

import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Table } from "@tiptap/extension-table";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableRow } from "@tiptap/extension-table-row";
import TextAlign from "@tiptap/extension-text-align";
import StarterKit from "@tiptap/starter-kit";

export function createEditorProps() {
	return {
		handleDrop: (event, view, moved) => {
			if (!view || moved) return false;

			const hasFiles = event.dataTransfer.files.length > 0;
			if (!hasFiles) return false;

			const images = Array.from(event.dataTransfer.files).filter((file) =>
				file.type.startsWith("image/"),
			);

			if (images.length === 0) return false;

			event.preventDefault();

			// Insert each image
			images.forEach((image) => {
				const reader = new FileReader();
				reader.onload = (e) => {
					const url = e.target?.result;
					if (url && typeof url === "string") {
						const { schema } = view.state;
						const coordinates = view.posAtCoords({
							left: event.clientX,
							top: event.clientY,
						});
						if (coordinates) {
							const node = schema.nodes.image.create({
								src: url,
								alt: image.name,
							});
							const transaction = view.state.tr.insert(coordinates.pos, node);
							view.dispatch(transaction);
						}
					}
				};
				reader.readAsDataURL(image);
			});

			return true;
		},
		handlePaste: (event, view) => {
			if (!view || !event.clipboardData) return false;

			const images = [];
			for (const item of event.clipboardData.items) {
				const file = item.getAsFile();
				if (file?.type.startsWith("image/")) {
					images.push(file);
				}
			}

			if (images.length === 0) return false;

			event.preventDefault();

			images.forEach((image) => {
				const reader = new FileReader();
				reader.onload = (e) => {
					const url = e.target?.result;
					if (url && typeof url === "string") {
						const { schema } = view.state;
						const node = schema.nodes.image.create({
							src: url,
							alt: image.name,
						});
						const transaction = view.state.tr.replaceSelectionWith(node);
						view.dispatch(transaction);
					}
				};
				reader.readAsDataURL(image);
			});

			return true;
		},
	};
}

export function createExtensions(placeholder) {
	return [
		StarterKit.configure({
			heading: {
				levels: [1, 2, 3],
			},
			// Link is bundled in StarterKit (v3) — configure it here instead of
			// adding a separate Link extension, which would create a duplicate.
			link: {
				openOnClick: false,
				HTMLAttributes: {
					class: "text-primary dark:text-secondary hover:text-primary-dark dark:hover:text-secondary-light underline",
				},
			},
		}),
		Image.configure({
			HTMLAttributes: {
				class: "max-w-full h-auto rounded-lg",
			},
		}),
		Placeholder.configure({
			placeholder,
		}),
		TextAlign.configure({
			types: ["heading", "paragraph"],
		}),
		// Underline is bundled in StarterKit (v3) — no need to add it again.
		Table.configure({
			resizable: true,
			HTMLAttributes: {
				class: "my-4",
			},
		}),
		TableRow.configure({
			HTMLAttributes: {
				class: "border border-gray-300 last:border-r",
			},
		}),
		TableHeader.configure({
			HTMLAttributes: {
				class: "border border-gray-300 font-semibold text-gray-900 bg-gray-50",
			},
		}),
		TableCell.configure({
			HTMLAttributes: {
				class: "border border-gray-300 px-3 py-2 text-sm",
			},
		}),
	];
}
