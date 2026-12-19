# Netlify CLI Setup for Nexapath Technologies

This project includes `netlify.toml`, `.netlify` in `.gitignore`, and helper scripts in `package.json` for accessing and managing your live Netlify site via Netlify CLI.

## 1. Prerequisites (Node.js & npm)

If `npm` is not installed yet on your Windows machine, install Node.js LTS first, then open a new terminal:

```powershell
winget install OpenJS.NodeJS.LTS
```

## 2. Install Netlify CLI Globally

```powershell
npm install -g netlify-cli
netlify --version
```

## 3. Connect Your Site to Netlify CLI

Run inside the repository folder (`nexapath-solution`):

```powershell
netlify login
netlify link
netlify status
```

Once linked (saved locally in git-ignored `.netlify/state.json`), you can inspect environment variables, run locally with Netlify env vars, or deploy:

```powershell
netlify env:list
netlify dev
netlify deploy --prod
```

Equivalent npm scripts are also configured in `package.json` (`npm run netlify:login`, `npm run netlify:link`, `npm run netlify:status`, `npm run netlify:env`, `npm run netlify:dev`, `npm run netlify:deploy`).
