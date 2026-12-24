# UI / UX implementation notes

The visual system uses a cinematic warm café photograph, dark espresso surfaces, copper/gold accents, violet reflections, teal live-state highlights and layered glass panels.

Interaction references supplied with the project were translated into framework-free HTML/CSS/JavaScript effects to preserve zero-build GitHub Pages deployment:

- **HoloMosaic:** the supplied React Bits ceramic-metal tile shader is the single background layer across customer and staff pages; staff pages use the low-cost 6 FPS profile.
- **GooeyNav / Dock:** pill navigation, compact operations access and mobile navigation.
- **GlassSurface / PixelCard / ChromaGrid:** translucent panels, hover rims, magnetic/spotlight-like card feedback and layered shadows.
- **ActivityRibbon / ContextMeter:** compact operational charts and capacity/metric readouts.
- **TimeWheel:** reservation time control is currently represented by a native accessible time-slot selector; this avoids introducing React/motion dependencies into the static deployment.

The admin dashboard layout follows the structure of the user-provided Dashdark X reference archive (sidebar, KPI cards, charts, activity table and status tags), re-authored in project-native styles and data views rather than embedding the reference dashboard build.
