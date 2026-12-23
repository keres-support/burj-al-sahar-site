# Burj Al Sahar

An interactive website for a fictional tower. Concept demo by Keres AI. Not a real development.

- Click any of the 29 floors to fly through its window and look around the rooms.
- Spin a live 3D model of the tower, or switch the view between day and night.
- Browse every home with its floor plan, plus amenities, location, gallery and contact pages.

The contact form is a demo. Nothing typed into it is sent or saved.

## Change it
All the words, homes, prices and settings are in `src/content.ts`. `BRAND` and `BRAND_AR` at the top are the tower's name; also change the name in `index.html`. `PACE` speeds up the camera moves for screen recordings.

    npm install
    npm run dev      # see it while you work
    npm run build    # writes the finished site to docs/ (photos and clips stay in docs/media)

GitHub Pages serves the `docs` folder on the `main` branch. After a change, build, commit and push, and the live site updates by itself.

The site also works on any other static host: upload what is inside `docs`. Opening `index.html` by double-clicking will not work, because browsers block video and 3D from local files.

## Handy addresses
- `#tour-10a` opens a home's walkthrough, and `#residence-10a` opens its page.
- `#calibrate` lets you drag the floor outlines on the photo and copy them.

## Credits
Pictures and video were made with AI. Fonts are Baskervville, Hanken Grotesk and Aref Ruqaa, all under the SIL Open Font License. 3D uses [three.js](https://threejs.org), MIT licence.
