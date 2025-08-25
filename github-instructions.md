# GitHub Setup Instructions

## Adding Your Codebase to GitHub

### 1. Initialize Git Repository
```bash
git init
```

### 2. Create `.gitignore` File
Create a `.gitignore` file in your project root:
```
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Build outputs
dist/
build/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# IDE files
.vscode/
.idea/

# OS files
.DS_Store
Thumbs.db

# Test results
test-results/
playwright-report/
coverage/

# TypeScript build info
*.tsbuildinfo
```

### 3. Add Files to Git
```bash
git add .
```

### 4. Make Initial Commit
```bash
git commit -m "Initial commit: PlanCycles calendar application"
```

### 5. Create GitHub Repository
1. Go to [GitHub.com](https://github.com)
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Name your repository (e.g., "plancycles")
5. Add a description: "Calendar application for planning and tracking cycles"
6. Choose Public or Private
7. Don't initialize with README (you already have files)
8. Click "Create repository"

### 6. Connect Local Repository to GitHub
Replace `yourusername` with your actual GitHub username:
```bash
git remote add origin https://github.com/yourusername/plancycles.git
git branch -M main
git push -u origin main
```

## Daily Commit Workflow

### Making Changes and Committing
```bash
# Check what files have changed
git status

# Add specific files
git add src/components/TopBar.tsx
# Or add all changes
git add .

# Commit with descriptive message
git commit -m "Add JSON string input feature to TopBar component"

# Push to GitHub
git push
```

### Commit Message Guidelines
Use clear, descriptive commit messages:
- `feat: add JSON string input button to TopBar`
- `fix: resolve calendar rendering issue on mobile`
- `refactor: improve validation logic in utils`
- `docs: update README with setup instructions`
- `test: add unit tests for date utilities`

### Useful Git Commands
```bash
# View commit history
git log --oneline

# See differences before committing
git diff

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Create and switch to new branch
git checkout -b feature-branch-name

# Switch back to main branch
git checkout main

# Merge feature branch
git merge feature-branch-name
```

## Best Practices

1. **Commit frequently** with small, focused changes
2. **Write clear commit messages** that explain what and why
3. **Test before committing** - make sure your code works
4. **Don't commit sensitive data** like API keys or passwords
5. **Use branches** for new features or experiments
6. **Pull before pushing** if working with others: `git pull origin main`

## Backup Strategy

Your GitHub repository serves as:
- **Version control** - track all changes over time
- **Backup** - your code is safe in the cloud
- **Collaboration** - others can contribute or review
- **Deployment** - can be connected to hosting services

Remember to push your changes regularly to keep your GitHub repository up to date!