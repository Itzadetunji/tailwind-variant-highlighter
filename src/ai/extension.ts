import * as vscode from "vscode";
import { createSemanticTokensProvider } from "./semanticTokensProvider";

/**
 * Extension activation entry point
 * Called when VS Code loads the extension (on startup or when a relevant file is opened)
 *
 * Activation events in package.json (onLanguage:html, etc.) determine when this runs.
 * This keeps the extension lightweight by only loading when needed.
 */
export function activate(context: vscode.ExtensionContext) {
	console.log("Tailwind Variant extension activated");

	// Check if user has enabled the extension in settings
	const config = vscode.workspace.getConfiguration("tailwindVariant");
	if (!config.get<boolean>("enableHighlighting", true)) {
		console.log("Tailwind Variant highlighting is disabled in settings");
		return;
	}

	// Create the semantic tokens provider for all Tailwind languages
	const provider = createSemanticTokensProvider(context);

	// Register the provider with VS Code for each supported language
	// Semantic tokens providers enable syntax highlighting based on token types
	const supportedLanguages = [
		"html",
		"jsx",
		"tsx",
		"python",
		"erb",
		"haml",
		"svelte",
		"vue",
	];

	for (const language of supportedLanguages) {
		const selector = { language, scheme: "file" };
		const registration =
			vscode.languages.registerDocumentSemanticTokensProvider(
				selector,
				provider,
				provider.legend_info,
			);
		context.subscriptions.push(registration);
	}

	// Optional: Add a command to toggle highlighting on/off
	const toggleCommand = vscode.commands.registerCommand(
		"tailwindVariant.toggleHighlighting",
		async () => {
			const config = vscode.workspace.getConfiguration("tailwindVariant");
			const currentState = config.get<boolean>("enableHighlighting", true);
			await config.update(
				"enableHighlighting",
				!currentState,
				vscode.ConfigurationTarget.Global,
			);
			vscode.window.showInformationMessage(
				`Tailwind Variant highlighting ${!currentState ? "enabled" : "disabled"}`,
			);
		},
	);
	context.subscriptions.push(toggleCommand);
}

/**
 * Called when the extension is deactivated
 * Cleanup code can be placed here (subscriptions are auto-removed by VS Code)
 */
export function deactivate() {
	console.log("Tailwind Variant extension deactivated");
}
