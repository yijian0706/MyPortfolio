# Tan Yi Jian, portfolio

Static site: HTML, CSS and JavaScript, built with Vite. The office on the home page and the glass on the 404 page are three.js.

    npm install
    npm run dev
    npm run build
    npm test

- `index.html`, `work/*/index.html`: the pages
- `src/glass.js`: the glass ring on the 404 page
- `src/office/`: the 3D office, copied from my own tool without the parts that talk to real agents. `day.js` holds the schedule
- `public/img/team/`: the figure on the 404 page, drawn with GPT
- `vite.config.js`: page titles, head, schema, sitemap, live address
- `CONTACT_EMAIL` (see `.env.example`): the email shown on the site. Set it in Vercel too.
- `SITE_URL`: set it when the site gets its own domain
