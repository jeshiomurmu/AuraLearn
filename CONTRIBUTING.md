# Contributing to AuraLearn

Thank you for your interest in contributing to **AuraLearn**! We're building a browser-native AI tutor that runs locally, respects privacy, and empowers learners everywhere. Your contributions—whether code, docs, design, or ideas—help make this vision a reality.

---

## 🎯 Ways to Contribute

| Area | Description | Good First Issues |
|------|-------------|-------------------|
| 🐛 **Bug Reports** | Found a bug? [Open an issue](https://github.com/jeshiomurmu/auralearn/issues/new?template=bug_report.md) with reproduction steps | [good-first-issue](https://github.com/jeshiomurmu/auralearn/labels/good%20first%20issue) |
| ✨ **Feature Requests** | Have an idea? [Request a feature](https://github.com/jeshiomurmu/auralearn/issues/new?template=feature_request.md) | [help-wanted](https://github.com/jeshiomurmu/auralearn/labels/help%20wanted) |
| 📖 **Documentation** | Improve README, add guides, write tutorials, translate | [documentation](https://github.com/jeshiomurmu/auralearn/labels/documentation) |
| 💻 **Code** | Fix bugs, add features, improve performance, refactor | [good-first-issue](https://github.com/jeshiomurmu/auralearn/labels/good%20first%20issue) |
| 🎨 **Design & UX** | UI improvements, accessibility, themes, mobile responsiveness | [design](https://github.com/jeshiomurmu/auralearn/labels/design) |
| 🧪 **Testing** | Unit tests, E2E tests, manual QA, bug reproduction | [testing](https://github.com/jeshiomurmu/auralearn/labels/testing) |
| 🌐 **i18n** | Translations, RTL support, locale handling | [i18n](https://github.com/jeshiomurmu/auralearn/labels/i18n) |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js 20+**
- **pnpm** (recommended) or npm/yarn
- Git

### Development Setup

```bash
# 1. Fork the repository on GitHub
# 2. Clone your fork
git clone https://github.com/YOUR_USERNAME/auralearn.git
cd auralearn

# 3. Add upstream remote
git remote add upstream https://github.com/jeshiomurmu/auralearn.git

# 4. Install dependencies
pnpm install

# 5. Copy environment template (optional for local-first mode)
cp .env.example .env.local
# Add your keys if you want cloud features (Clerk, Supabase, etc.)

# 6. Start development server
pnpm dev

# 7. Open http://localhost:3000
```

### Verify Your Setup

```bash
# Type checking
pnpm tsc --noEmit

# Linting
pnpm lint

# Build check
pnpm build
```

All checks must pass before submitting a PR.

---

## 🌿 Development Workflow

### 1. Create a Branch

```bash
git checkout -b feat/amazing-feature
# or
git checkout -b fix/bug-description
# or
git checkout -b docs/update-readme
```

### 2. Make Changes

Follow the existing code style and patterns:

- **TypeScript strict mode** — No `any`, explicit types
- **Functional components** — Hooks over classes
- **Colocated tests** — `*.test.ts` next to source
- **Conventional commits** — `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
- **Dark-academic theme** — Use `bg-[#131314]`, glassmorphism utilities

---

## 📝 Conventional Commits

This project follows the [Conventional Commits](https://www.conventionalcommits.org/) specification. All commit messages must follow this format:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Commit Types

| Type | Description | Example |
|------|-------------|---------|
| `feat` | A new feature | `feat: add flashcard spaced repetition` |
| `fix` | A bug fix | `fix: resolve PDF parsing memory leak` |
| `docs` | Documentation only changes | `docs: update getting started guide` |
| `refactor` | Code change that neither fixes a bug nor adds a feature | `refactor: simplify RAG pipeline` |
| `test` | Adding missing tests or correcting existing tests | `test: add unit tests for SM-2 scheduler` |
| `chore` | Changes to the build process, auxiliary tools, libraries | `chore: upgrade Next.js to 16.2.6` |
| `style` | Formatting, missing semi colons, etc; no code change | `style: format with prettier` |
| `perf` | A code change that improves performance | `perf: optimize flashcard render loop` |
| `ci` | Changes to CI configuration files and scripts | `ci: add playwright to github actions` |
| `build` | Changes that affect the build system or external dependencies | `build: update tailwindcss to v4` |

### Scope (Optional)

The scope provides additional context about which part of the codebase is affected:

```
feat(flashcards): add SM-2 algorithm support
fix(api): handle rate limit errors gracefully
docs(readme): update environment variables
refactor(tutor): extract skill tree logic
test(hooks): add tests for useIdentity
chore(deps): update @supabase/supabase-js
```

### Breaking Changes

If a commit introduces a breaking change, append `!` after the type/scope and add `BREAKING CHANGE:` in the footer:

```
feat(api)!: change user profile response structure

BREAKING CHANGE: The user profile endpoint now returns a flat object instead of nested structure. Update your clients accordingly.
```

### Commit Message Guidelines

1. **Use the imperative mood** — "add" not "added" or "adds"
2. **Keep the subject line ≤ 50 characters** — Wrap body at 72 characters
3. **Reference issues** — `Fixes #123`, `Closes #456`, `Refs #789`
4. **One logical change per commit** — Split large changes into multiple commits

### Examples

```bash
# Feature
git commit -m "feat(flashcards): add spaced repetition SM-2 algorithm"

# Bug fix
git commit -m "fix(pdf): handle password-protected PDFs gracefully

Closes #234"

# Documentation
git commit -m "docs: add environment setup guide for local LLMs"

# Refactor
git commit -m "refactor(tutor): extract skill tree into separate module

This improves testability and allows reuse in the dashboard."

# Breaking change
git commit -m "feat(api)!: migrate to Supabase Auth v2

BREAKING CHANGE: Auth tokens now use JWT format. Update middleware."
```

### 3. Test Your Changes

```bash
# Run development server for manual testing
pnpm dev

# Run type checking
pnpm tsc --noEmit

# Run linting
pnpm lint

# Build for production
pnpm build
```

### 4. Commit & Push

```bash
# Stage changes
git add .

# Commit with conventional message
git commit -m "feat: add amazing feature"

# Push to your fork
git push origin feat/amazing-feature
```

### 5. Open a Pull Request

1. Go to your fork on GitHub
2. Click "Compare & pull request"
3. Fill in the PR template
4. Reference any related issues: `Fixes #123`
5. Wait for review — we'll respond within a few days!

---

## 📋 Pull Request Guidelines

### Before Submitting

- [ ] All checks pass (`pnpm build`, `pnpm lint`, `pnpm tsc --noEmit`)
- [ ] Tests added for new functionality
- [ ] Documentation updated if needed
- [ ] Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)
- [ ] PR description explains **what** and **why**, not just **how**

### PR Title Format

```
feat: add flashcard spaced repetition algorithm
fix: resolve PDF parsing memory leak
docs: update getting started guide
refactor: simplify RAG pipeline
test: add unit tests for SM-2 scheduler
```

### Review Process

1. **Automated checks** — CI runs lint, type-check, build
2. **Maintainer review** — At least one approval required
3. **Address feedback** — Push updates to the same branch
4. **Merge** — Squash and merge after approval

---

## 🏗️ Code Style & Architecture

### TypeScript

```typescript
// ✅ Good: Explicit types, no any
interface User {
  id: string;
  name: string;
  email: string;
}

function getUser(id: string): Promise<User | null> {
  // ...
}

// ❌ Bad: any, implicit types
function getUser(id) {
  // ...
}
```

### React Components

```tsx
// ✅ Good: Functional component, proper types
interface FlashcardCardProps {
  card: Flashcard;
  onFlip: () => void;
}

export function FlashcardCard({ card, onFlip }: FlashcardCardProps) {
  return (
    <div className="bg-[#131314]/80 backdrop-blur-sm rounded-xl p-6">
      {/* ... */}
    </div>
  );
}
```

### File Organization

```
src/
├── app/                    # Next.js App Router pages
│   ├── (dashboard)/       # Protected dashboard routes
│   ├── (auth)/            # Auth pages
│   └── api/               # API routes
├── components/
│   ├── ui/                # Reusable primitives (Radix-based)
│   ├── dashboard/         # Dashboard-specific components
│   ├── tutor/             # Tutor components
│   └── [feature]/         # Feature-specific components
├── hooks/                 # Custom React hooks
├── lib/
│   ├── ai/               # AI providers, embeddings, RAG
│   ├── auth/             # Auth utilities
│   ├── db/               # Database clients (IndexedDB, Supabase)
│   ├── ingestion/        # Document ingestion pipeline
│   └── utils/            # Shared utilities
├── store/                # Zustand stores
└── types/                # Shared TypeScript types
```

### Theming

AuraLearn uses a **dark-academic** theme:

```css
/* Background */
bg-[#131314]           /* Primary background */
bg-[#1a1a1c]           /* Elevated surfaces */

/* Glassmorphism */
bg-white/5             /* Subtle glass */
backdrop-blur-sm       /* Blur effect */
border-white/10        /* Subtle borders */

/* Text */
text-white             /* Primary */
text-zinc-400          /* Secondary */
text-zinc-500          /* Muted */

/* Accent */
text-amber-400         /* Gold accent */
border-amber-500/30    /* Gold borders */
```

---

## 🧪 Testing

### Running Tests

```bash
# Unit tests
pnpm test

# E2E tests (requires dev server running)
pnpm test:e2e

# Watch mode
pnpm test:watch
```

### Writing Tests

- **Unit tests**: Colocate with source (`*.test.ts`)
- **Component tests**: Use React Testing Library
- **E2E tests**: Playwright in `e2e/`
- **Test naming**: `describe('Component', () => { it('should do X', () => { ... }) })`

---

## 🏷️ Issue Labels

| Label | Meaning |
|-------|---------|
| `bug` | Something isn't working |
| `enhancement` | New feature or improvement |
| `documentation` | Docs need updates |
| `good first issue` | Good for newcomers |
| `help wanted` | Extra hands needed |
| `design` | UI/UX related |
| `testing` | Testing related |
| `i18n` | Internationalization |
| `priority: high` | Urgent |
| `priority: low` | Nice to have |

---

## 🎓 Priority Areas for Contribution

### 🔴 High Priority

| Area | Description | Skills Needed |
|------|-------------|---------------|
| **Mobile PWA** | Service worker, offline shell, install prompt | Service Workers, Workbox, PWA |
| **Accessibility** | WCAG 2.1 AA, ARIA, keyboard nav, contrast | a11y, React Aria, testing |
| **Teacher Features** | Assignment creation, grading, analytics | React, Supabase, Charts |
| **Study Rooms** | Real-time collaboration, shared context | WebRTC, Supabase Realtime |

### 🟡 Medium Priority

| Area | Description | Skills Needed |
|------|-------------|---------------|
| **Local LLM** | Model quantization, more models (Phi, Gemma) | WebGPU, WebLLM, Transformers.js |
| **PDF Parsing** | OCR, table extraction, layout analysis | PDF.js, Tesseract.js |
| **Cloud Sync UI** | Conflict resolution UI, sync status | React, IndexedDB, Supabase |
| **Plugin System** | Custom AI providers, extensions | TypeScript, plugin architecture |

### 🟢 Good First Issues

| Area | Description | Skills Needed |
|------|-------------|---------------|
| **Documentation** | API docs, guides, tutorials | Markdown, technical writing |
| **Translations** | i18n setup, locale files | i18next, translation |
| **UI Polish** | Loading states, empty states, animations | Framer Motion, Tailwind |
| **Tests** | Unit tests for utilities, hooks | Vitest, React Testing Library |

---

## 🤝 Community Guidelines

### Code of Conduct

We follow the [Contributor Covenant](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). Be respectful, inclusive, and constructive.

### Communication

- **GitHub Issues** — Bug reports, feature requests, questions
- **GitHub Discussions** — General questions, ideas, show-and-tell
- **Pull Requests** — Code review, design discussions

### Getting Help

- Check existing [issues](https://github.com/jeshiomurmu/auralearn/issues) and [discussions](https://github.com/jeshiomurmu/auralearn/discussions)
- Search the codebase for similar patterns
- Ask in a new Discussion if unsure

---

## 📄 License

By contributing to AuraLearn, you agree that your contributions will be licensed under the [MIT License](LICENSE).

---

## 🙏 Recognition

Contributors are recognized in:

- **README.md** — Contributors section
- **Release notes** — Per-release acknowledgments
- **GitHub Contributors graph** — Automatic

---

## 📞 Questions?

Open a [GitHub Discussion](https://github.com/jeshiomurmu/auralearn/discussions) or [Issue](https://github.com/jeshiomurmu/auralearn/issues/new) — we're happy to help!

---

<p align="center">
  <strong>Thank you for contributing to AuraLearn! 🌟</strong><br>
  Together, we're building the future of private, local-first AI learning.
</p>