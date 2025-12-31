// Tokenizer for Tailwind CSS strings
// Breaks down Tailwind classes into their semantic components (variants, classes, operators, brackets)

// Token types that map to semantic token types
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

/**
 * Tokenizes a Tailwind class string into individual tokens
 * Example: "hover:text-red-500/50" → [Variant("hover"), Class("text"), Operator("-"), ...]
 */
export function tokenizeTailwindClass(className: string): Token[] {
	const tokens: Token[] = [];
	let pos = 0;

	// Important prefix (!) is treated as an operator
	if (className.startsWith("!")) {
		tokens.push({
			startPos: pos,
			endPos: pos + 1,
			type: TokenType.Operator,
			value: "!",
		});
		pos = 1;
	}

	// Extract variant prefix (everything before the colon)
	const colonIndex = className.indexOf(":");
	if (colonIndex !== -1) {
		const variantSection = className.substring(pos, colonIndex);
		const variantTokens = parseVariantSection(variantSection, pos);
		tokens.push(...variantTokens);
		pos = colonIndex + 1; // Move past the colon
	}

	// Parse the remaining class and its modifiers
	const classTokens = parseClassSection(className.substring(pos), pos);
	tokens.push(...classTokens);

	return tokens;
}

/**
 * Parses the variant section (before the colon)
 * Handles nested variants and separates them with underscores
 * Example: "dark:lg:hover" → [Variant("dark"), Variant("lg"), Variant("hover")]
 */
function parseVariantSection(section: string, startPos: number): Token[] {
	const tokens: Token[] = [];
	const parts = section.split("_"); // Tailwind uses underscores to separate nested variants

	let currentPos = startPos;
	for (let i = 0; i < parts.length; i++) {
		const part = parts[i];
		if (part.length > 0) {
			const isVariant = TAILWIND_VARIANTS.has(part);
			tokens.push({
				startPos: currentPos,
				endPos: currentPos + part.length,
				type: isVariant ? TokenType.Variant : TokenType.Class,
				value: part,
			});
		}
		currentPos += part.length + 1; // +1 for the underscore separator
	}

	return tokens;
}

/**
 * Parses the class section (after the colon)
 * Handles class names with dashes, numbers, custom brackets, and modifiers
 * Example: "text-red-500/75" → [Class(...), Operator("-"), ..., Operator("/"), ...]
 */
function parseClassSection(section: string, startPos: number): Token[] {
	const tokens: Token[] = [];
	let currentPos = startPos;
	let current = "";

	for (let i = 0; i < section.length; i++) {
		const char = section[i];

		// Square brackets denote custom values - tokenize them differently
		if (char === "[") {
			// Flush any accumulated text first
			if (current.length > 0) {
				addClassTokens(current, currentPos, tokens);
				currentPos += current.length;
				current = "";
			}

			// Find matching closing bracket
			const closingIndex = section.indexOf("]", i);
			if (closingIndex !== -1) {
				const bracketContent = section.substring(i, closingIndex + 1);
				parseBracketContent(bracketContent, currentPos, tokens);
				currentPos += bracketContent.length;
				i = closingIndex;
			}
		} else if (char === "-" || char === "/" || char === "+") {
			// These are operators that separate class components
			if (current.length > 0) {
				addClassTokens(current, currentPos, tokens);
				currentPos += current.length;
				current = "";
			}
			tokens.push({
				startPos: currentPos,
				endPos: currentPos + 1,
				type: TokenType.Operator,
				value: char,
			});
			currentPos += 1;
		} else {
			current += char;
		}
	}

	// Flush remaining text
	if (current.length > 0) {
		addClassTokens(current, currentPos, tokens);
	}

	return tokens;
}

/**
 * Parses the content inside square brackets
 * Example: [top:_10px] → brackets, property, operators, units
 */
function parseBracketContent(
	content: string,
	startPos: number,
	tokens: Token[],
): void {
	// Opening bracket
	tokens.push({
		startPos: startPos,
		endPos: startPos + 1,
		type: TokenType.Bracket,
		value: "[",
	});

	const inner = content.substring(1, content.length - 1);
	let currentPos = startPos + 1;
	let current = "";

	for (let i = 0; i < inner.length; i++) {
		const char = inner[i];

		// Underscores inside brackets are whitespace substitutes
		if (char === "_") {
			if (current.length > 0) {
				addClassTokens(current, currentPos, tokens);
				currentPos += current.length;
				current = "";
			}
			tokens.push({
				startPos: currentPos,
				endPos: currentPos + 1,
				type: TokenType.Operator,
				value: "_",
			});
			currentPos += 1;
		} else if (char === ":" || char === "/" || char === "+" || char === "*") {
			if (current.length > 0) {
				addClassTokens(current, currentPos, tokens);
				currentPos += current.length;
				current = "";
			}
			tokens.push({
				startPos: currentPos,
				endPos: currentPos + 1,
				type: TokenType.Operator,
				value: char,
			});
			currentPos += 1;
		} else {
			current += char;
		}
	}

	if (current.length > 0) {
		addClassTokens(current, currentPos, tokens);
	}

	// Closing bracket
	const endPos = startPos + content.length;
	tokens.push({
		startPos: endPos - 1,
		endPos: endPos,
		type: TokenType.Bracket,
		value: "]",
	});
}

/**
 * Helper function to tokenize text that represents a class name or identifier
 * Intelligently separates numbers from text when appropriate
 */
function addClassTokens(text: string, startPos: number, tokens: Token[]): void {
	if (text.length === 0) {
		return;
	}

	// Simple heuristic: if it's all numbers, treat as one token
	if (/^\d+$/.test(text)) {
		tokens.push({
			startPos,
			endPos: startPos + text.length,
			type: TokenType.Class,
			value: text,
		});
		return;
	}

	// Otherwise, add the whole identifier
	tokens.push({
		startPos,
		endPos: startPos + text.length,
		type: TokenType.Class,
		value: text,
	});
}
