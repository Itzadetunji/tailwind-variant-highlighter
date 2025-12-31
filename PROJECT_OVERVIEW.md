# Tailwind Variant VS Code Extension

A semantic tokenizer extension that highlights Tailwind CSS classes with intelligent parsing of variants, modifiers, and custom values. All colors are configurable through VS Code settings.

## Features

✨ **Smart Tokenization**

- Detects Tailwind variants (hover, dark, md, etc.)
- Highlights utility classes differently
- Recognizes custom bracket values
- Handles operators and modifiers (/, +, -)

🎨 **Fully Configurable**

- Adjust colors for each token type
- Enable/disable highlighting per-user
- Real-time updates without reloading

📁 **Supports Multiple Languages**

- HTML, JSX, TSX, Python, ERB, Haml, Svelte, Vue
- Auto-activates when opening these files

## Project Structure

```
src/
├── extension.ts                 # Main entry point - wires everything together
├── semanticTokensProvider.ts    # Scans documents and requests tokenization
└── tailwindTokenizer.ts         # Core parsing logic - breaks down Tailwind strings

package.json                      # Extension manifest - defines settings, token types, activation
ARCHITECTURE.md                   # Deep dive into how everything works
GETTING_STARTED.md               # Step-by-step guide for new developers
example.html                      # Test file with various Tailwind patterns
```

## How Each File Works

### `extension.ts` - The Orchestrator

- **When:** VS Code calls this when you open an HTML, JSX, Python, etc. file
- **What it does:**
  1. Checks if user enabled the feature in settings
  2. Creates a semantic tokens provider
  3. Registers the provider with VS Code for each language
  4. Sets up a command to toggle highlighting on/off
- **Key insight:** Extensions are lazy-loaded - this only runs when needed

### `semanticTokensProvider.ts` - The Document Scanner

- **When:** VS Code calls this repeatedly as user edits
- **What it does:**
  1. Scans entire document for class attributes using regex
  2. Finds patterns like `class="..."`, `@apply`, etc.
  3. For each Tailwind class string, calls the tokenizer
  4. Builds a map of "token type at position X-Y"
  5. Returns to VS Code, which applies colors
- **Key insight:** You don't handle colors here - you just identify _what things are_

### `tailwindTokenizer.ts` - The Parser Engine

- **When:** Called by the provider for each Tailwind class string
- **What it does:**
  1. Splits class string by colons to find variants
  2. Checks variant names against known Tailwind variants
  3. Parses the class name part, handling dashes, numbers, operators
  4. Special handling for square brackets (custom values)
  5. Returns array of tokens with their types and positions
- **Key insight:** Pure logic with no VS Code dependencies - easy to test and understand

## Configuration

Users adjust these in VS Code Settings (Cmd+,):

```json
{
	"tailwindVariant.enableHighlighting": true,
	"tailwindVariant.variantColor": "#B583D3",
	"tailwindVariant.classColor": "#AFD9F8",
	"tailwindVariant.bracketColor": "#AFD9F8",
	"tailwindVariant.operatorColor": "#BABABA"
}
```

These are defined in `package.json` under `contributes.configuration`.

## Semantic Token Types

The extension defines these token types:

- **tailwindVariant** - hover, dark, md, focus, etc.
- **tailwindClass** - text, bg, flex, grid, etc.
- **tailwindBracket** - [ and ] in custom values
- **tailwindOperator** - -, /, +, \_, :, etc.

VS Code matches these against your color settings.

## Example Tokenization

Input: `hover:text-red-500/50`

```
"hover"      → tailwindVariant  (matches TAILWIND_VARIANTS set)
":"          → (skipped - separator)
"text"       → tailwindClass
"-"          → tailwindOperator
"red"        → tailwindClass
"-"          → tailwindOperator
"500"        → tailwindClass
"/"          → tailwindOperator
"50"         → tailwindClass
```

Input: `w-[calc(100%_+_4px)]`

```
"w"          → tailwindClass
"-"          → tailwindOperator
"["          → tailwindBracket
"calc"       → tailwindClass
"("          → tailwindOperator
"100%"       → tailwindClass
"_"          → tailwindOperator (whitespace substitute)
"+"          → tailwindOperator
"4px"        → tailwindClass
"]"          → tailwindBracket
```

## Running Locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Run in debug mode**

   - Press `F5` in VS Code
   - Extension dev host window opens
   - Open `example.html` to see highlighting

3. **Modify and reload**

   - Edit source files
   - Press Ctrl+R in dev window to reload
   - Changes apply immediately

4. **Package for distribution**
   ```bash
   npm run compile
   npm install -g vsce
   vsce package
   ```

## Key VS Code Concepts

**Activation Events** (`package.json`)

- `onLanguage:html`, `onLanguage:jsx`, etc.
- Extension only loads when these conditions match
- Keeps VS Code lightweight

**Semantic Tokens Provider**

- Implements `DocumentSemanticTokensProvider`
- Returns detailed token information
- VS Code handles all the theming

**Configuration**

- Defined in `package.json` under `contributes.configuration`
- Accessible via `vscode.workspace.getConfiguration()`
- Triggers change listeners for real-time updates

**Subscriptions**

- All listeners and registrations pushed to `context.subscriptions`
- VS Code auto-cleans them up on deactivation
- Prevents memory leaks

## Extending the Extension

**Add more variants:**
Edit the `TAILWIND_VARIANTS` Set in `tailwindTokenizer.ts`

**Support more languages:**
Add to `supportedLanguages` array in `extension.ts` and `activationEvents` in `package.json`

**Improve pattern detection:**
Update regex patterns in `semanticTokensProvider.ts`

**Add more token types:**
Add to `semanticTokenTypes` in `package.json` and update the tokenizer

## Learn More

- [ARCHITECTURE.md](ARCHITECTURE.md) - Detailed technical walkthrough
- [GETTING_STARTED.md](GETTING_STARTED.md) - Step-by-step guide for developers
- [VS Code Extension API Docs](https://code.visualstudio.com/api)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
