export enum TokenType {
	Variant = "tailwindVariant",
	Class = "tailwindClass",
	Bracket = "tailwindBracket",
	Operator = "tailwindOperator",
}

// Represents a single token with its position and type
export interface Token {
	startPos: number;
	endPos: number;
	type: TokenType;
	value: string;
}

// Common Tailwind variants - covers most common use cases
const TAILWIND_VARIANTS = new Set([
	// Pseudo-classes
	"hover",
	"focus",
	"active",
	"disabled",
	"visited",
	"target",
	"focus-within",
	"focus-visible",
	"group-hover",
	"group-focus",
	// Responsive breakpoints
	"sm",
	"md",
	"lg",
	"xl",
	"2xl",
	// Color schemes
	"dark",
	"light",
	// Print media
	"print",
	"portrait",
	"landscape",
	// Motion
	"motion-safe",
	"motion-reduce",
	"prefers-reduced-motion",
	// Orientation
	"portrait",
	"landscape",
	// Other common variants
	"first",
	"last",
	"odd",
	"even",
	"empty",
	"group",
	"peer",
	"before",
	"after",
	"supports",
	"has",
	"checked",
]);

const tokenizeTailwindClass = (classString: string): Token[] => {
	if (classString.length === 0) {
		return [];
	}

	const tokens: Token[] = [];

	for (let index = 0; index < classString.length; index++) {
		if (index === 0 && classString.startsWith("!")) {
			tokens.push({
				startPos: 0,
				endPos: 1,
				type: TokenType.Operator,
				value: classString[0],
			});
		} else if (index === classString.length - 1 && classString.endsWith(")")) {
			tokens.push({
				startPos: classString.length - 1,
				endPos: classString.length,
				type: TokenType.Bracket,
				value: classString[classString.length - 1],
			});
		}
	}
};

console.log(tokenizeTailwindClass("dark:hover:focus:text-white"));
