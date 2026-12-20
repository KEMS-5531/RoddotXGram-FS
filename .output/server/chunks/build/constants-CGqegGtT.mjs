// app/utils/constants.ts
var SECTION_CATEGORIES = [
	"Général",
	"Maths & Sciences",
	"Langues",
	"Lettres & Philosophie",
	"Méthodes",
	"Orientation",
	"Autre"
];
function categoryTone(category) {
	return {
		"Général": "bg-primary/10 text-primary",
		"Maths & Sciences": "bg-info/10 text-info",
		"Langues": "bg-secondary/25 text-base-content",
		"Lettres & Philosophie": "bg-accent/20 text-base-content",
		"Méthodes": "bg-success/10 text-success",
		"Orientation": "bg-warning/20 text-base-content",
		"Autre": "bg-base-200 text-base-content/70"
	}[category] ?? "bg-base-200 text-base-content/70";
}

export { SECTION_CATEGORIES as S, categoryTone as c };
//# sourceMappingURL=constants-CGqegGtT.mjs.map
