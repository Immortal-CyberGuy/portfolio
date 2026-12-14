# The Immortal System · Shubham Garg

The root route is a persistent Three.js application. React supplies keyboard controls, readable stage details and links to the pre-rendered professional pages. No API keys or external services are needed.

[Checks](TESTING.md) · [Evidence and credits](ATTRIBUTION.md)

## Run

Use Node 24 with npm. Run `npm ci` and `npm run dev`. For the pre-rendered version, use `npm run build` followed by `npm run preview`.

## Navigation

Choose **Start the story** to follow a hotel guest’s email through conversation memory and access checks. Then explore how DevSnap preserves design details, see its hackathon result and follow its tools into related work. The chapter markers and arrow keys move through the story. **Open lab** unlocks the full controls for the current example. Both modes support direct links such as `/#story/mail` and `/#explore/projects`, including browser Back and Forward.

Drag to rotate the machine, use the wheel or **Explode core** to separate the layers and select a layer. The index opens every scene. Escape closes the index or returns to the core. Motion can be reduced in the index or through the OS preference.

1. **Intelligence Core** uses six rotating assemblies, a programmable optical surface and a custom studio reflection map.
2. **System Architect** runs two local GydeXP examples. Try the follow-up with and without saved context. Then switch the requested property without changing the signed-in property. Select any named module to examine its state.
3. **Project Engine** demonstrates a design export, a bilingual field review and separate lesson playback and completion states.
4. **[Achievement Vault](/#explore/vault)** opens automatically. Select any of the six numbers on the dial, use the previous and next controls, or tap the open medal to advance. The original illustrations represent the achievements. Event photos, posts and source links are available alongside them.
5. **[Knowledge Graph](/#explore/graph)** has two directions. Start with a cyan project to inspect its technology stack. Choose a violet skill to see the projects using it. Larger stacks have a second page. Drag to tilt, use the zoom controls or select the central chip to reset the view.
6. **Intelligence Interface** uses deterministic local matching. Search for Redis and open the related scene.
7. **Final Transmission** assembles the SG mark and links to professional channels.

## Other routes

| Path | Contents |
| --- | --- |
| `/recruiter` | Searchable work, repository notes, event photos, education, profile links and PDF |
| `/work/devsnap` | Design handoff example and team submission |
| `/work/legalsetu` | English and Hindi sample clauses and versioned sources |
| `/experience/gydexp` | Hotel email, staff review and two-property booking examples |
| `/resume` | Printable résumé with public professional links |

## Architecture

- `src/system/engine.ts` owns the renderer, camera paths, raycasting, projected labels and rendering budget. The core and email board load first. Other machines are constructed on demand.
- `src/system/trace.ts` builds a queue for each request. The player can step, pause or replay. Hotel examples run only in the browser with fictional data. They perform no network calls, authentication, payment or real email operations.
- `src/content.ts` holds shared professional information. `src/system/data.ts` assembles relationships and citations. `src/system/Panels.tsx` presents the controls. The older Realm implementation is outside the root import graph.
- `npm run assets -- --art-only` refreshes share art from a real browser frame. The résumé is regenerated only when the flag is omitted.

## Deployment

The previous story release is preserved at `6d3dc28` on `backup/before-vault-graph`. The release before the guided story is preserved at `32dde5b` on `backup/immortal-system-live`. The earlier Realm version is archived at `bfcf4ba` on `backup/immortal-realm-production`. Vercel builds the static site into `dist`. Set `SITE_URL` for a custom canonical domain.
