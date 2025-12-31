## Tailwind Variant Extension - Architecture Guide

This extension provides semantic highlighting for Tailwind CSS classes with full configurability through VS Code settings.

### How It Works

#### 1. **Activation Flow** (`src/extension.ts`)

When you open a file with HTML, JSX, Python, or other supported languages, VS Code triggers the extension's `activate()` function:

- Reads configuration to check if highlighting is enabled
- Creates a semantic tokens provider for each language
- Registers the provider with VS Code
- Creates a toggle command for easy on/off switching

#### 2. **Semantic Tokenization** (`src/semanticTokensProvider.ts`)

The provider scans documents for Tailwind class strings using regex patterns:

- Finds `class="..."`, `className="..."`, `:class="..."` attributes
- Finds `@apply` CSS directives
- For each Tailwind class, calls the tokenizer
- Sends token information to VS Code for syntax highlighting

#### 3. **Tailwind Tokenizer** (`src/tailwindTokenizer.ts`)

This is the core parsing logic that breaks down each class string:

**Example:** `hover:text-red-500/50`

- `hover` → Variant token (matched against TAILWIND_VARIANTS set)
- `text` → Class token
- `-` → Operator token
- `red` → Class token
- `-` → Operator token
- `500` → Class token
- `/` → Operator token
- `50` → Class token

**Custom Values:** `w-[calc(100%_+_4px)]`

- `w` → Class token
- `-` → Operator token
- `[` → Bracket token
- `calc` → Class token
- `(` → Operator token
- etc.

The tokenizer intelligently handles:

- **Variants** (hover, dark, md) - matched against a set of common variants
- **Class names** with dashes and numbers
- **Operators** (-, /, +, \_, :, \*, etc.)
- **Custom brackets** with CSS properties and values
- **Modifiers** (opacity, color scale)

### Configuration

Users can customize colors in VS Code settings:

```json
{
	"tailwindVariant.enableHighlighting": true,
	"tailwindVariant.variantColor": "#B583D3",
	"tailwindVariant.classColor": "#AFD9F8",
	"tailwindVariant.bracketColor": "#AFD9F8",
	"tailwindVariant.operatorColor": "#BABABA"
}
```

These settings are defined in `package.json` under `contributes.configuration`.

### Semantic Token Types

The extension defines 4 semantic token types in `package.json`:

- `tailwindVariant` - Variants like hover, dark, md
- `tailwindClass` - Utility class names
- `tailwindBracket` - Square brackets in custom values
- `tailwindOperator` - Operators between components

VS Code matches these token types against color rules, either from themes or from the color configuration above.

### Extending the Extension

**To add more variants:**

1. Edit the `TAILWIND_VARIANTS` Set in `tailwindTokenizer.ts`
2. The tokenizer will automatically recognize them

**To support more file types:**

1. Add language ID to `supportedLanguages` array in `extension.ts`
2. Add it to `activationEvents` in `package.json`

**To improve regex patterns:**
The regex patterns in `semanticTokensProvider.ts` can be enhanced to catch:

- Other template syntaxes (Angular, etc.)
- Different attribute styles
- Inline styles with Tailwind

### Key VS Code Concepts Used

- **Activation Events** - Controls when the extension loads
- **Semantic Tokens Provider** - Supplies token info for syntax highlighting
- **Configuration** - Settings users can modify
- **Commands** - User-triggered actions
- **Subscriptions** - Event listeners and cleanup management

### Testing

1. Press `F5` to launch an extension development host
2. Open an HTML file with Tailwind classes
3. Verify classes are highlighted with configured colors
4. Try changing settings in User Settings (Cmd+,)
5. See highlighting update in real-time
