import { o as useAuthUser, q as useState, g as useRequestFetch } from '../virtual/entry.mjs';

// app/composables/useConversations.ts
function useConversations() {
	const user = useAuthUser();
	const conversations = useState("messages:conversations", () => []);
	const loading = useState("messages:conversations:loading", () => false);
	const loaded = useState("messages:conversations:loaded", () => false);
	const search = useState("messages:conversations:search", () => "");
	const requestFetch = useRequestFetch();
	async function load(silent = false) {
		if (!user.value) {
			conversations.value = [];
			loaded.value = false;
			return;
		}
		if (!silent) loading.value = true;
		try {
			const q = search.value.trim();
			const res = await requestFetch("/api/messages/conversations", { query: q ? { search: q } : void 0 });
			conversations.value = res.conversations.map((c) => ({
				...c,
				unreadCount: Number(c.unreadCount)
			}));
			loaded.value = true;
		} catch {} finally {
			loading.value = false;
		}
	}
	return {
		conversations,
		loading,
		loaded,
		search,
		load
	};
}

export { useConversations as u };
//# sourceMappingURL=useConversations-CbEjPKaw.mjs.map
