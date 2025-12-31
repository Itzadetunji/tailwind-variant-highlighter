## Getting Started with Your Tailwind Variant Extension

### Quick Start

1. **Run the Extension in Debug Mode**

   - Press `F5` in VS Code
   - A new window opens with the extension loaded
   - Open `example.html` to see the highlighting in action

2. **Configure Colors**

   - Open Settings (Cmd+, on Mac, Ctrl+, on Windows)
   - Search for "tailwindVariant"
   - Adjust colors for each token type

3. **Toggle Highlighting**
   - Press Cmd+Shift+P (or Ctrl+Shift+P)
   - Type "Toggle Tailwind Highlighting"
   - Colors will disappear/reappear

### Understanding the Code Structure

#### **File: `src/extension.ts`** (Main Entry Point)

```typescript
// Activation: VS Code calls this when opening files with supported languages
// Think of it as: "Hey, extension, a user opened an HTML file!"
export function activate(context: vscode.ExtensionContext) {
	// 1. Check if user enabled the feature
	// 2. Create a parser (semantic tokens provider)
	// 3. Tell VS Code: "Use this parser for syntax highlighting"
	// 4. Set up commands the user can run
}
```

**Key Concept:** The `context` object is how your extension communicates with VS Code. When you push things to `context.subscriptions`, you're saying "remember this for cleanup."

#### **File: `src/semanticTokensProvider.ts`** (The Highlighter)

```typescript
// Implements: vscode.DocumentSemanticTokensProvider
// Job: Look at document text and return "this part is a variant, that part is a class"
// VS Code handles the actual coloring based on your token types

async provideDocumentSemanticTokens(document) {
  const builder = new vscode.SemanticTokensBuilder(this.legend);
  // 1. Find all Tailwind class strings using regex
  // 2. For each class, send to tokenizer
  // 3. For each token, tell VS Code its type and position
  return builder.build();
}
```

**Key Concept:** You don't apply colors here - you just identify _what things are_. VS Code applies colors via theme or settings.

#### **File: `src/tailwindTokenizer.ts`** (The Parser)

```typescript
// This is pure logic - no VS Code dependencies
// Job: Break "hover:text-red-500/50" into meaningful pieces
// Returns: Array of tokens with types (Variant, Class, Operator, etc.)

export function tokenizeTailwindClass(className: string): Token[] {
	// 1. Handle "!" important prefix
	// 2. Find and parse variant section (before ":")
	// 3. Find and parse class section (after ":")
	// 4. Return array of tokens with positions
}
```

**Key Concept:** This file is completely decoupled from VS Code, making it testable and reusable.

### The Tokenization Pipeline

```
Input: "hover:text-red-500/75"
                 ↓
          1. Detect ":" → has variants
                 ↓
          2. "hover" → Check if in TAILWIND_VARIANTS set → Variant token
                 ↓
          3. "text-red-500/75" → Parse class section
                 ↓
          4. "text" → Class token
             "-" → Operator token
             "red" → Class token
             "-" → Operator token
             "500" → Class token
             "/" → Operator token
             "75" → Class token
                 ↓
Output: Array of 7 tokens with types and positions
```

### Configuration System

**In `package.json`:**

```json
"configuration": {
  "properties": {
    "tailwindVariant.variantColor": {
      "type": "string",
      "default": "#B583D3",
      "description": "Color for variants"
    }
    // ... more settings
  }
}
```

**How it works:**

1. User modifies settings (Settings UI or `settings.json`)
2. Change listener triggers in `semanticTokensProvider.ts`
3. VS Code re-requests semantic tokens (re-renders)
4. Theme now uses new color values

### Common Patterns You'll Use

**Registering something with the context:**

```typescript
const listener = vscode.workspace.onDidChangeConfiguration(...);
context.subscriptions.push(listener);
// ✅ Good: VS Code will clean it up when extension deactivates
```

**Executing a command:**

```typescript
vscode.commands.executeCommand("editor.action.triggerSuggest");
// This asks VS Code to run one of its built-in commands
```

**Getting configuration:**

```typescript
const config = vscode.workspace.getConfiguration("tailwindVariant");
const color = config.get<string>("variantColor", "#B583D3");
// Second parameter is the default if setting doesn't exist
```

### Next Steps to Enhance

1. **Add More Variants**

   - Edit `TAILWIND_VARIANTS` set in `tailwindTokenizer.ts`
   - Test with new classes

2. **Improve Pattern Matching**

   - Update regex in `semanticTokensProvider.ts` to catch more patterns
   - Support other frameworks (Angular, Svelte binding syntax, etc.)

3. **Add Custom Color Schemes**

   - Create theme-specific color configurations
   - Allow importing from user's theme

4. **Optimize Performance**
   - Add caching for parsed classes
   - Limit tokenization to visible ranges for large files

### Debugging Tips

**See extension logs:**

- Open Output panel (View → Output)
- Select "Tailwind Variant" from dropdown
- See all `console.log()` output

**Reload extension:**

- Press Ctrl+R in the extension dev window to reload

**Check token highlighting:**

- Open Command Palette (Cmd+Shift+P)
- Run "Developer: Inspect Editor Tokens and Scopes"
- Click on a Tailwind class to see what tokens were assigned
