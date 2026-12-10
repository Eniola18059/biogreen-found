# Biogreen Environmental Foundation website

Static site: no build step, no CMS. Upload the whole folder to any static host (Netlify, Vercel, cPanel, GitHub Pages).

Pages: `index.html` (Home, with FAQ), `about.html`, `our-work.html`, `get-involved.html`, `contact.html`.

## Make the forms send email (one-time, 2 minutes)
1. Go to https://web3forms.com and create a free access key using `info.biogreenfoundation@gmail.com`.
2. In `get-involved.html` and `contact.html`, replace `YOUR_WEB3FORMS_ACCESS_KEY` with that key.
Until you do, the forms open the visitor's email app with the message pre-filled, so nothing is lost.

## Things to confirm with the client
- WhatsApp number (currently the Biogreen Energy number, +234 901 582 5058).
- Mission, vision and values text, and the founder bio sentence about the Foundation.
- Use of Biogreen Energy field photos on the Foundation site.
- Trustees/board names (empty state on About).
- Biodiversity and water photos on Our work and the Home hero load from Unsplash. Download your preferred images into `assets/img/` and update the `src` for a fully self-hosted site.

## Structure
`assets/css/styles.css`, `assets/js/main.js`, `assets/img/`, `assets/fonts/`.
