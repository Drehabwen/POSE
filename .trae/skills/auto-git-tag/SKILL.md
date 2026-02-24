---
name: "auto-git-tag"
description: "Automatically generates semantic version tags for Git repositories. Invoke when user wants to create a tag, release version, or needs version management."
---

# Auto Git Tag

This skill automatically generates semantic version tags for Git repositories based on code changes.

## When to Use

- User asks to create a tag
- User wants to release a new version
- User needs version management
- User says "打tag" or "create a tag"

## Semantic Versioning Rules

Follow [SemVer 2.0](https://semver.org/):

```
MAJOR.MINOR.PATCH

MAJOR - Breaking changes / Major features
MINOR - New features, backward compatible
PATCH - Bug fixes, small improvements
```

## Tag Naming Convention

### Standard Format
```
v{MAJOR}.{MINOR}.{PATCH}

Examples:
- v1.0.0 - Initial release
- v1.1.0 - New feature added
- v1.1.1 - Bug fix
- v2.0.0 - Breaking change
```

### Pre-release Format
```
v{MAJOR}.{MINOR}.{PATCH}-{PRERELEASE}

Examples:
- v1.0.0-alpha.1
- v1.0.0-beta.2
- v1.0.0-rc.1
```

## Workflow

### Step 1: Check Git Status
```bash
git status
git log --oneline -10
git tag --sort=-version:refname | head -5
```

### Step 2: Analyze Changes
Analyze commits since last tag:
```bash
git log <last-tag>..HEAD --oneline
```

Determine version bump:
- `feat:`, `feature:` → MINOR bump
- `fix:`, `bugfix:` → PATCH bump
- `BREAKING CHANGE:`, `feat!:` → MAJOR bump
- `docs:`, `style:`, `refactor:` → No version bump (or PATCH)

### Step 3: Generate Tag Name
Based on analysis, generate appropriate tag name:
- If no previous tag exists → `v1.0.0`
- If minor changes → increment PATCH
- If new features → increment MINOR
- If breaking changes → increment MAJOR

### Step 4: Create Tag
```bash
# Annotated tag (recommended)
git tag -a v{VERSION} -m "Release v{VERSION}: {BRIEF_DESCRIPTION}"

# Push tag to remote
git push origin v{VERSION}
```

## Tag Message Template

```
Release v{VERSION}

## What's Changed
- Change 1
- Change 2

## Features (for MINOR bumps)
- New feature description

## Bug Fixes (for PATCH bumps)
- Fix description

## Breaking Changes (for MAJOR bumps)
- Breaking change description
```

## Examples

### Example 1: Initial Release
```
User: "打一个tag"

Actions:
1. Check git status - no previous tags
2. Generate: v1.0.0
3. Create: git tag -a v1.0.0 -m "Release v1.0.0: Initial release"
```

### Example 2: Feature Release
```
User: "打个tag"

Actions:
1. Last tag: v1.0.0
2. Commits: feat: add 3D model, feat: add dashboard
3. Generate: v1.1.0 (new features)
4. Create: git tag -a v1.1.0 -m "Release v1.1.0: Add 3D model and dashboard"
```

### Example 3: Bug Fix Release
```
User: "创建一个tag"

Actions:
1. Last tag: v1.1.0
2. Commits: fix: skeleton drawing, fix: camera initialization
3. Generate: v1.1.1 (bug fixes)
4. Create: git tag -a v1.1.1 -m "Release v1.1.1: Fix skeleton and camera issues"
```

## Automation Script

```bash
#!/bin/bash
# auto-tag.sh

# Get latest tag
LATEST_TAG=$(git describe --tags --abbrev=0 2>/dev/null || echo "v0.0.0")

# Parse version
MAJOR=$(echo $LATEST_TAG | sed 's/v\([0-9]*\).\([0-9]*\).\([0-9]*\)/\1/')
MINOR=$(echo $LATEST_TAG | sed 's/v\([0-9]*\).\([0-9]*\).\([0-9]*\)/\2/')
PATCH=$(echo $LATEST_TAG | sed 's/v\([0-9]*\).\([0-9]*\).\([0-9]*\)/\3/')

# Analyze commits
if git log $LATEST_TAG..HEAD --oneline | grep -q "BREAKING\|!:"; then
    MAJOR=$((MAJOR + 1))
    MINOR=0
    PATCH=0
elif git log $LATEST_TAG..HEAD --oneline | grep -q "feat:\|feature:"; then
    MINOR=$((MINOR + 1))
    PATCH=0
else
    PATCH=$((PATCH + 1))
fi

NEW_TAG="v${MAJOR}.${MINOR}.${PATCH}"
echo "New tag: $NEW_TAG"
```

## Notes

- Always use annotated tags (`-a`) for better documentation
- Include meaningful commit messages for tag history
- Consider using pre-release tags for testing (alpha, beta, rc)
- Push tags to remote after creation for team visibility
