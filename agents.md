# SearchSlash - Chrome Extension

## Project Overview

**SearchSlash** is a Chrome extension that expands Google Search operators from slash commands typed directly into the Google search box.

Users type shortcuts like `/site`, `/pdf`, `/title`, and the extension converts them into valid Google search syntax in real time.

**Tagline:** Type slash commands, build advanced Google searches faster.

---

## Core Behavior

The extension runs on supported Google search pages and watches the main search input (`name="q"`).

When the user types supported slash commands, the content script rewrites them inline.

### Examples

- `/site github.com` -> `site:github.com`
- `/pdf` -> `filetype:pdf`
- `/title algorithm` -> `intitle:algorithm`
- `/site github.com /pdf /title algorithm` -> `site:github.com filetype:pdf intitle:algorithm`

The user stays in the same Google search field. No dropdown, preset picker, or stored query system is involved in the live search flow.

---

## Supported Operators

### Operators With Values

| Shortcut | Expands To | Example |
|----------|------------|---------|
| `/site` | `site:` | `/site github.com` -> `site:github.com` |
| `/title` | `intitle:` | `/title algorithm` -> `intitle:algorithm` |
| `/url` | `inurl:` | `/url python` -> `inurl:python` |
| `/after` | `after:` | `/after 2024-01-01` -> `after:2024-01-01` |
| `/before` | `before:` | `/before 2024-12-31` -> `before:2024-12-31` |
| `/exclude` | `-` | `/exclude tutorial` -> `-tutorial` |
| `/exact` | `"` | `/exact machine learning` -> `"machine learning"` |
| `/related` | `related:` | `/related example.com` -> `related:example.com` |
| `/link` | `link:` | `/link example.com` -> `link:example.com` |
| `/define` | `define:` | `/define recursion` -> `define:recursion` |
| `/cache` | `cache:` | `/cache example.com` -> `cache:example.com` |
| `/author` | `author:` | `/author john` -> `author:john` |
| `/source` | `source:` | `/source bbc` -> `source:bbc` |

### Operators Without Values

| Shortcut | Expands To |
|----------|------------|
| `/pdf` | `filetype:pdf` |
| `/doc` | `filetype:doc` |
| `/xlsx` | `filetype:xlsx` |

---

## Current Architecture

### File Structure

```text
SearchSlash/
├── manifest.json
├── agents.md
├── src/
│   └── content-script.js
├── ui/
│   └── settings.html
└── icons/
    ├── icon-16.png
    ├── icon-48.png
    └── icon-128.png
```

### Runtime Design

#### `src/content-script.js`

This is the core extension logic.

Responsibilities:
- detect Google search inputs
- listen to typing in the search field
- convert supported slash commands into Google operator syntax
- preserve cursor position while rewriting text
- support stacked operators in one query
- finalize quote behavior for `/exact`

#### `ui/settings.html`

This is a lightweight informational popup.

Responsibilities:
- show examples
- list supported operators
- explain how the extension works

#### `manifest.json`

Defines:
- manifest v3 configuration
- supported Google domain match patterns
- content script injection
- popup and icons

---

## How It Works

1. The extension loads on supported Google domains.
2. The content script attaches listeners to the Google search input.
3. As the user types slash commands, matching shortcuts are replaced inline.
4. Value-based operators convert when the user types a space after the shortcut.
5. No-value operators convert when typed as standalone tokens.
6. `/exact` is handled specially so quotes close properly when the query continues or the user submits.

---

## Supported User Flow

### Single Operator

```text
Input:  /site github.com
Output: site:github.com
```

### Multiple Operators

```text
Input:  /site github.com /pdf /title algorithm
Output: site:github.com filetype:pdf intitle:algorithm
```

### Exclusion

```text
Input:  python /exclude tutorial
Output: python -tutorial
```

### Exact Match

```text
Input:  /exact machine learning
Output: "machine learning"
```

---

## Design Principles

- **Inline first:** everything happens in Google's existing search box
- **Minimal UI:** no dropdowns, no presets, no modal workflows
- **Fast to learn:** slash shortcuts map directly to Google operators
- **Stackable:** users can build complex queries naturally
- **Low friction:** keyboard-first workflow

---

## Scope

### Included

- real-time slash operator expansion
- Google search page support
- multiple operator stacking
- lightweight help popup

### Not Included

- query history
- preset storage
- dropdown suggestions
- validation of domains, dates, or syntax correctness
- cross-search-engine support

---

## Known Constraints

- Works on supported Google domains matched in `manifest.json`
- Assumes users know the meaning of advanced operators
- Does not validate whether a typed value is a valid domain, date, or URL
- Exact phrase behavior depends on the quote-finalization logic

---

## Manual Testing Checklist

1. Open `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `SearchSlash` folder
5. Open Google
6. Test `/site github.com`
7. Test `/pdf`
8. Test `/title algorithm`
9. Test `/site github.com /pdf /title algorithm`
10. Test `/exclude tutorial`
11. Test `/exact machine learning`
12. Press Enter and confirm final query text is correct

---

## Suggested Next Priorities

1. Improve first-run discoverability
2. Expand testing across more Google surfaces
3. Refine the popup copy and examples
4. Consider lightweight aliases only if they keep the product simple

---

**Status:** MVP working
**Maintainer:** Shrutik
