---
name: Pull Request
about: Submit a pull request for AuraLearn
title: "[TYPE] Brief description"
labels: ""
assignees: ""
---

## 📋 Description

<!-- Provide a clear and concise description of what this PR does -->

## 🎯 Type of Change

<!-- Check all that apply -->

- [ ] 🐛 **Bug fix** (non-breaking change which fixes an issue)
- [ ] ✨ **New feature** (non-breaking change which adds functionality)
- [ ] 💥 **Breaking change** (fix or feature that would cause existing functionality to not work as expected)
- [ ] 📝 **Documentation** (updates to docs, comments, README, etc.)
- [ ] ♻️ **Refactor** (code change that neither fixes a bug nor adds a feature)
- [ ] ⚡ **Performance** (code change that improves performance)
- [ ] ✅ **Tests** (adding missing tests or correcting existing tests)
- [ ] 🔧 **Chore** (changes to build process, tooling, dependencies)

## 🔗 Related Issues

<!-- Link to related issues using keywords: Fixes #123, Closes #456, Refs #789 -->

- Fixes #
- Closes #
- Refs #

## 🧪 Testing

<!-- Describe how you tested your changes -->

### Test Plan
- [ ] Unit tests pass (`pnpm test`)
- [ ] Integration tests pass (`pnpm test:integration`)
- [ ] E2E tests pass (`pnpm test:e2e`)
- [ ] Manual testing completed

### Manual Test Steps
1. 
2. 
3. 

### Screenshots / Recordings
<!-- Add screenshots or screen recordings for UI changes -->

| Before | After |
|--------|-------|
|        |       |

## 📦 Changes Made

<!-- List the key changes in this PR -->

### Files Modified
- 

### New Files
- 

### Deleted Files
- 

## ⚠️ Breaking Changes

<!-- If this PR introduces breaking changes, describe them here and migration steps -->

- [ ] No breaking changes
- [ ] Breaking changes documented below

### Migration Guide
<!-- If breaking changes, provide migration steps -->

## ✅ Checklist

<!-- Ensure all items are checked before requesting review -->

### Code Quality
- [ ] Code follows the project's style guide (ESLint, Prettier)
- [ ] TypeScript compiles without errors (`pnpm typecheck`)
- [ ] No `console.log` or `debugger` statements in production code
- [ ] No commented-out code blocks

### Testing
- [ ] New code has test coverage
- [ ] All existing tests pass
- [ ] Edge cases considered and tested

### Documentation
- [ ] README updated (if applicable)
- [ ] CHANGELOG.md updated (if applicable)
- [ ] API documentation updated (if applicable)
- [ ] Inline comments added for complex logic

### Security & Performance
- [ ] No secrets or API keys committed
- [ ] No unnecessary dependencies added
- [ ] Performance impact assessed
- [ ] Database migrations are reversible (if applicable)

### Accessibility
- [ ] Semantic HTML used
- [ ] ARIA labels where needed
- [ ] Color contrast meets WCAG AA
- [ ] Keyboard navigation works

## 👀 Reviewer Notes

<!-- Any specific areas you'd like reviewers to focus on -->

## 📚 Additional Context

<!-- Any other context, configuration, or data that might be relevant to this PR -->

---

<details>
<summary>📋 <strong>Conventional Commit Checklist</strong> (expand to verify)</summary>

- [ ] Commit message follows Conventional Commits format
- [ ] Type is one of: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `style`, `perf`, `ci`, `build`
- [ ] Scope is lowercase and descriptive (e.g., `api`, `ui`, `auth`, `flashcards`)
- [ ] Subject is imperative mood, ≤ 50 chars
- [ ] Body explains *what* and *why*, not *how* (wrap at 72 chars)
- [ ] Footer references issues: `Fixes #123`, `Closes #456`
- [ ] Breaking changes marked with `!` and `BREAKING CHANGE:` footer

</details>

---

> **Note for Maintainers:** This PR template enforces our contribution standards. Please ensure all checkboxes are addressed before merging.