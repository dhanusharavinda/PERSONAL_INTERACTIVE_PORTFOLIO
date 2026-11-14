# The Screen in Front of Me

[Live portfolio](https://dhanush-aravind-portfolio.vercel.app/)

Open `index.html` in a browser to preview the portfolio. Keep the files and folders together. The preview runs locally without Blender, a server, or an API key.

The butterfly wing geometry is adapted from [ASCII Animals](https://github.com/Pawan-webdeveloper/Ascii-Animals-extension). See the [MIT license](media/ASCII-Animals-MIT.txt).

## Update the last chapter

Open `now.js` in a text editor. Change the title, place, copy, or project links and save. Reload the preview and select **Projects** to see the changes. Add a new paragraph in the copy with `\n`.

To change the visual for the last chapter, place your image in `media` and add `stagePhoto: 'media/my-photo.webp'` and `stagePhotoAlt: 'A short description of the photo'` to `now.js`.

## Edit the rest of the site

`story.js` contains the earlier chapters, `scene.js` contains the Three.js sets, and `app.js` connects the page to the stage. Rebuild the local browser script after editing these files:

```powershell
npx esbuild app.js --bundle --minify --target=es2022 --outfile=portfolio.js
```

The chapter menu jumps directly to any scene. Select a photo to open it at a larger size. Select a monitor again, use **Back to wide view**, or press Escape to leave a close-up. The application builder demo uses three scripted briefs to show planning, model routing, testing, and iteration.
