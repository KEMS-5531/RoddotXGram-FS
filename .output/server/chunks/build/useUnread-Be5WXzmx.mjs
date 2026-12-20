import { q as useState, o as useAuthUser, $ as $fetch$1 } from '../virtual/entry.mjs';

// app/composables/useUnread.ts
function useUnread() {
	const count = useState("messages:unread", () => 0);
	const user = useAuthUser();
	async function refresh() {
		if (!user.value) {
			count.value = 0;
			return;
		}
		try {
			const res = await $fetch$1("/api/messages/unread");
			count.value = Number(res.count) || 0;
		} catch {}
	}
	return {
		count,
		refresh
	};
}

export { useUnread as u };
//# sourceMappingURL=useUnread-Be5WXzmx.mjs.map
