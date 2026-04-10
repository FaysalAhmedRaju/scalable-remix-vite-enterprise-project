# Advanced Git Guide for This Project

Practical scenarios you will encounter on a senior engineering team, with exact commands.

---

## 1. Branching Strategy

```
main           ← always deployable (protected)
  └── develop  ← integration branch (optional)
        ├── feat/product-filters
        ├── fix/lazy-image-cls
        └── chore/upgrade-vite
```

**Rules:**
- `main` is protected. No direct pushes. PR + CI required.
- Feature branches are short-lived (< 2 days ideally).
- Branch names follow `type/short-description` convention.

---

## 2. Rebase (Keep Feature Branch Up to Date)

### Problem
Your `feat/product-filters` branch is 10 commits behind `main`. A merge would create a noisy merge commit.

### Solution: Rebase

```bash
# 1. Fetch latest remote state
git fetch origin

# 2. Switch to your feature branch
git checkout feat/product-filters

# 3. Replay your commits on top of the latest main
git rebase origin/main
```

**What happens:**
```
Before:
  A - B - C (main)
       \
        D - E (feat/product-filters)

After rebase:
  A - B - C (main)
               \
                D' - E' (feat/product-filters — replayed)
```

Commits D and E are rewritten as D' and E' — same changes, new parent.

### Resolving Rebase Conflicts

```bash
# When a conflict occurs during rebase:
git status                     # See which files conflict
# Edit the files to resolve conflicts
git add app/routes/products._index.tsx   # Stage the resolved file
git rebase --continue          # Continue to next commit

# To abort and go back to before the rebase:
git rebase --abort
```

### Interactive Rebase (Squash / Reword / Fixup)

Clean up "WIP" commits before opening a PR:

```bash
# Rebase the last 4 commits interactively
git rebase -i HEAD~4
```

Your editor opens with:
```
pick a1b2c3 Add product card component
pick d4e5f6 WIP
pick g7h8i9 fix typo in ProductCard
pick j0k1l2 WIP cleanup
```

Change to:
```
pick a1b2c3 Add product card component
fixup d4e5f6 WIP           ← squash into previous, discard message
reword g7h8i9 fix typo     ← squash and let you edit message
fixup j0k1l2 WIP cleanup   ← squash into previous
```

Result: 1 clean commit instead of 4 messy ones.

---

## 3. Cherry-Pick (Port a Specific Commit)

### Scenario
A critical bug fix landed on `main` in commit `abc1234`. You need that fix in your long-running `feat/v2-redesign` branch without merging all of main.

```bash
# 1. Find the commit hash
git log main --oneline --grep="fix lazy image"

# Output:
# abc1234 fix: lazy image CLS when thumbnail missing

# 2. Cherry-pick that single commit onto your branch
git checkout feat/v2-redesign
git cherry-pick abc1234
```

**Cherry-pick a range of commits:**
```bash
# Pick commits from abc1234 up to and including def5678 (inclusive range)
git cherry-pick abc1234^..def5678
```

**Cherry-pick without committing (stage only):**
```bash
git cherry-pick --no-commit abc1234
# Review changes, then commit manually
git commit -m "cherry-pick: apply lazy image fix"
```

### If Cherry-Pick Conflicts

```bash
git status                     # Identify conflicting files
# Resolve conflicts in editor
git add app/components/LazyImage/LazyImage.tsx
git cherry-pick --continue
```

---

## 4. Bisect (Find the Commit That Introduced a Bug)

### Scenario
Tests were green 2 days ago. Something broke. You don't know which of the 40 commits caused it.

```bash
# 1. Start bisect
git bisect start

# 2. Mark current state as broken
git bisect bad

# 3. Mark a known-good commit (2 days ago)
git bisect good v1.0.0         # or use a commit hash

# Git checks out the midpoint — you test it:
# npm test → fails? → git bisect bad
# npm test → passes? → git bisect good

# Git binary-searches through commits (log2(40) ≈ 6 steps)
git bisect good                # or bad, based on test result
# ... repeat ...

# 4. Git identifies the culprit commit
# "abc1234 is the first bad commit"

# 5. End bisect — return to HEAD
git bisect reset
```

**Automated bisect (run a test script):**
```bash
git bisect start
git bisect bad
git bisect good v1.0.0
git bisect run npm test        # Git runs npm test at each step automatically
```

---

## 5. Handling Complex Merge Conflicts

### Setting up a Better Merge Tool

```bash
# Use VS Code as the merge conflict editor
git config --global merge.tool vscode
git config --global mergetool.vscode.cmd 'code --wait $MERGED'

# Show 3-way diff (ours | base | theirs) instead of 2-way
git config --global merge.conflictstyle diff3
```

### Reading a Conflict

```typescript
<<<<<<< HEAD (your branch)
const limit = 12;
||||||| base (common ancestor — only with diff3 style)
const limit = 10;
======= (their branch / incoming)
const limit = 20;
>>>>>>> origin/main
```

**Decision tree:**
1. `diff3` shows the original value (`10`). Your team changed it to `12`, theirs to `20`.
2. Talk to the other engineer or check the PR — is `20` intentional?
3. Choose one or merge (`const limit = Math.max(12, 20)` = `20`).

### The "Ours" and "Theirs" Shortcuts

```bash
# Accept all incoming changes from the other branch for a specific file:
git checkout --theirs app/routes/products._index.tsx

# Accept all your changes, ignore incoming:
git checkout --ours app/routes/products._index.tsx

# Then stage the file:
git add app/routes/products._index.tsx
```

---

## 6. The Workflow: Feature Branch → PR → Merge

```bash
# Start a new feature
git checkout main && git pull
git checkout -b feat/add-product-search

# Work... commit often
git add app/routes/products._index.tsx
git commit -m "feat: add search input to products page"

# Keep up with main while you work
git fetch origin
git rebase origin/main

# Push and open PR
git push -u origin feat/add-product-search
gh pr create --title "feat: product search" --body "Closes #42"

# After PR is approved, merge via GitHub UI (squash merge)
# Delete the remote branch
git push origin --delete feat/add-product-search
git checkout main && git pull
```

---

## 7. Useful One-Liners

```bash
# Pretty log with branch graph
git log --oneline --graph --decorate --all

# Who changed this line? (blame with date)
git log -p -S "getProducts" --since="1 week ago"

# Undo last commit but keep changes staged
git reset --soft HEAD~1

# Stash work-in-progress (with a message)
git stash push -m "WIP: search filter UI"
git stash pop               # Restore latest stash

# Find all commits that touched a specific file
git log --follow --oneline app/utils/api.ts

# Show what changed between two branches
git diff main...feat/product-filters

# Clean up local branches already merged to main
git branch --merged main | grep -v main | xargs git branch -d
```

---

## 8. Git Hooks (Enforced Code Quality)

Git hooks run scripts at specific lifecycle events. They live in `.git/hooks/` or are managed by tools like `husky`.

```bash
# Install husky (Git hooks manager)
npm install --save-dev husky lint-staged
npx husky init
```

`.husky/pre-commit`:
```bash
#!/bin/sh
# Run linting on staged files before every commit
npx lint-staged
```

`package.json`:
```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "jest --findRelatedTests --passWithNoTests"]
  }
}
```

This means: **every commit automatically passes linting and related tests** — no broken code enters the repo.
