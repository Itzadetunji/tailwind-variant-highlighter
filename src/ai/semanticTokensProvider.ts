// Semantic Tokens Provider for Tailwind CSS
// Registers with VS Code to provide semantic token information for syntax highlighting

import * as vscode from "vscode";
import { tokenizeTailwindClass } from "./tailwindTokenizer";

/**
 * Provides semantic tokens for Tailwind CSS classes in documents
 * VS Code uses this to apply syntax highlighting based on token types
 */
export class TailwindSemanticTokensProvider
	implements vscode.DocumentSemanticTokensProvider
{
	// Define the token types and modifiers this provider supports
	private legend: vscode.SemanticTokensLegend;

	constructor() {
		this.legend = new vscode.SemanticTokensLegend(
			[
				"tailwindVariant",
				"tailwindClass",
				"tailwindBracket",
				"tailwindOperator",
			],
			["declaration", "definition"],
		);
	}

	/**
	 * Main entry point called by VS Code to get semantic tokens for a document
	 * Returns a SemanticTokensBuilder containing all tokens to highlight
	 */
	async provideDocumentSemanticTokens(
		document: vscode.TextDocument,
	): Promise<vscode.SemanticTokens> {
		const builder = new vscode.SemanticTokensBuilder(this.legend);

		// Regex to match Tailwind class strings in common formats
		// Matches: class="..." className="..." :class="..." :className="..."
		// Also matches CSS @apply and similar directives
		const classAttributeRegex =
			/(?:class|className|:class|:className)=["'`]([^"'`]+)["'`]/g;
		const applyRegex = /@apply\s+([^;]+)/g;

		// Process each line in the document
		for (let lineNum = 0; lineNum < document.lineCount; lineNum++) {
			const line = document.lineAt(lineNum);
			const text = line.text;

			// Find all class attribute matches on this line
			// Check for class attributes
			let classMatch: RegExpExecArray | null = classAttributeRegex.exec(text);
			while (classMatch !== null) {
				const classString = classMatch[1];
				this.tokenizeAndRegister(
					builder,
					lineNum,
					classMatch.index + classMatch[0].indexOf(classString),
					classString,
				);
				classMatch = classAttributeRegex.exec(text);
			}

			// Check for @apply directives
			let applyMatch: RegExpExecArray | null = applyRegex.exec(text);
			while (applyMatch !== null) {
				const classString = applyMatch[1].trim();
				this.tokenizeAndRegister(
					builder,
					lineNum,
					applyMatch.index + applyMatch[0].indexOf(classString),
					classString,
				);
				applyMatch = applyRegex.exec(text);
			}
		}

		return builder.build();
	}

	/**
	 * Tokenizes a Tailwind class string and registers each token with the builder
	 * The builder tracks position information for VS Code's renderer
	 */
	private tokenizeAndRegister(
		builder: vscode.SemanticTokensBuilder,
		lineNum: number,
		lineStartPos: number,
		classString: string,
	): void {
		// Split by whitespace to handle multiple classes in one attribute
		const classes = classString.split(/\s+/).filter((c) => c.length > 0);

		let currentPos = lineStartPos;
		for (const singleClass of classes) {
			// Tokenize this individual Tailwind class
			const tokens = tokenizeTailwindClass(singleClass);

			// Register each token with VS Code
			for (const token of tokens) {
				builder.push(
					lineNum,
					currentPos + token.startPos,
					token.endPos - token.startPos,
					this.getTokenTypeIndex(token.type),
				);
			}

			currentPos += singleClass.length + 1; // +1 for the space separator
		}
	}

	/**
	 * Maps token type strings to numeric indices for the legend
	 * The legend defines the order of token types
	 */
	private getTokenTypeIndex(tokenType: string): number {
		const types = [
			"tailwindVariant",
			"tailwindClass",
			"tailwindBracket",
			"tailwindOperator",
		];
		return types.indexOf(tokenType);
	}

	/**
	 * Return the legend describing token types and modifiers
	 */
	get legend_info(): vscode.SemanticTokensLegend {
		return this.legend;
	}
}

/**
 * Creates and configures the semantic tokens provider
 * Also sets up event listeners to update highlighting when config changes
 */
export function createSemanticTokensProvider(
	context: vscode.ExtensionContext,
): TailwindSemanticTokensProvider {
	const provider = new TailwindSemanticTokensProvider();

	// Listen for configuration changes and trigger re-highlighting
	// This allows users to change colors without restarting VS Code
	const configChangeListener = vscode.workspace.onDidChangeConfiguration(
		(event) => {
			if (event.affectsConfiguration("tailwindVariant")) {
				// Tell VS Code to re-compute semantic tokens for all documents
				vscode.commands.executeCommand("editor.action.triggerSuggest").then(
					() => {
						// Successfully triggered re-render
					},
					() => {
						// Silent fail - this is just to trigger a re-render
					},
				);
			}
		},
	);

	context.subscriptions.push(configChangeListener);

	return provider;
}
