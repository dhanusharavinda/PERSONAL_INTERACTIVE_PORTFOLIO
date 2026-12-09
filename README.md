# The Screen in Front of Me | Dhanush Aravind

[Live portfolio](https://dhanush-aravind-portfolio.vercel.app/)

An interactive, graphic-novel portfolio inspired by the tactile obsidian, parchment, and crimson aesthetic of Santioni Spirits ("The Notturno Experience"), telling Dhanush Aravind's journey from one quiet desk to Dublin City University, 2,500+ applications, Google HQ Dublin, Planet in Galway, and Tailorly AI.

## Local Preview

Because the site uses native ES modules and WebGL shaders (`ink-canvas.js`, `relic-stage.js`, `main.js`), serve the folder over a local HTTP server:

```powershell
npx serve .
```

Then open the printed `http://localhost:...` URL in your browser. It deploys directly to Vercel with zero build step via `vercel.json`.

## Updating Your Content

- **Quick updates (`now.js`)**: Edit `now.js` to change your current "Back at the desk" note and featured links without touching any other file.
- **Full story & milestones (`story-data.js`)**: Edit `story-data.js` to update monitor demos, flagship 3D showcase builds, career milestones, or hobbies.
- **Bespoke artwork (`media/art/`)**: Contains the stylized black-suit portrait (`dhanush-portrait.jpg`) and graphic-novel woodcut illustrations alongside your authentic journey photography in `media/`.
