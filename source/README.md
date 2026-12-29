# Your Voxel Cinema project

Edit `timeline.json` to direct a short film. Each scene is a separate Three.js diorama; all motion is seekable. `engine/` is yours to change. Tools run **from this project directory** and write to `out/`.

## First run

1. Install Node.js 22.20+ with npm (Node 24 recommended), FFmpeg 5.1+ with `libx264` and matching FFprobe on `PATH`. Check `node --version`, `ffmpeg -version` and `ffprobe -version` in the same terminal. On Windows use `npm.cmd` if PowerShell blocks `npm.ps1`.
2. Run `npm ci --ignore-scripts` to install the locked dependencies, then `npm run setup` for Playwright Chromium Headless Shell. Linux also needs Chromium's system packages. In a managed environment, ask the administrator for the Playwright Chromium dependencies. The application uses no rendering API.
3. Run `npm run doctor`. Like the skill doctor, it tests `libx264`, `-fps_mode` and `alimiter` latency support. It also checks the timeline and launches Chromium to verify WebGL2. If you extracted a project ZIP, create `media/` if needed before adding files.
4. Run `npm run board -- --check` and `npm run preview`. Open `out/board.jpg` and `out/preview/<slug>.mp4`.

## Export in 2K or 4K

Choose a command for a one-off render from the Three.js scenes. The timeline must be exactly 16:9 or 9:16. The renderer keeps that orientation, leaves `timeline.json` intact and never enlarges your preview.

| Command | Landscape / portrait | MP4 |
| --- | --- | --- |
| `npm run render -- --resolution 2k` | QHD 2560×1440 / 1440×2560 | `out/standard-2k/<slug>.mp4` |
| `npm run render -- --resolution 4k` | UHD 3840×2160 / 2160×3840 | `out/standard-4k/<slug>.mp4` |

- **Check a still first:** `npm run still -- --at 2.3 --resolution 4k`. For the full film, start with one worker (the default) and allow ample disk space and time.
- **Choose quality separately:** `--resolution` accepts `2k` and `4k` in either case on `render`, `still` and `qa` only. Use `--profile standard` (default with this flag), `cinematic` or `ultra`. The capped `draft` and `preview` profiles are incompatible.
- **Recheck the same export:** `npm run qa -- --resolution 4k` checks the standard 4K MP4. If you rendered with `--profile cinematic`, repeat that option to check `out/cinematic-4k/<slug>.mp4`.
- **Set a permanent or custom size:** edit `size` in `timeline.json`, e.g. `"size": [3840, 2160]`, then run `npm run render` without `--resolution`.

## Commands

| Command | Output / use |
| --- | --- |
| `npm run validate` | Validate fields, scene lengths, file paths and cue ordering; review warnings. |
| `npm run analyze -- --song media/track.wav --lyrics media/lines.lrc` | Estimate tempo and energy; import optional timestamped LRC lines to `out/analysis.json`. No timeline edits. |
| `npm run roughcut -- --song media/track.wav --lyrics media/lines.lrc --seconds 12` | Prepare an editable `out/proposal.json` from supplied lines or a beat grid. `--lyrics` is optional. Review before adopting. Override estimates with `--bpm 120 --offset 0.1`. |
| `npm run still -- --at 2.1 --profile standard` | `out/still-<frame>.png`, at film seconds. |
| `npm run board -- --check` | Panels and timestamps; also verify seeking, transforms and approximate settled text bounds at every frame. |
| `npm run preview -- --profile draft` | Small, fast 384 px long edge with sound. Omit profile for 640 px preview. |
| `npm run render` | Full timeline resolution, one worker by default. Use `-- --workers 2` for two workers if resources permit. |
| `npm run render -- --profile cinematic` | Multisampling, depth blur, denser bloom and lower CRF. `ultra` requests more samples and a lower CRF still. |
| `npm run qa -- --profile preview` | Re-check an existing export for this profile. Default `standard`. |
| `npm run package` | Writes and verifies `out/<slug>-source.zip` without renders or dependencies. See sharing rules below. |

All profiles keep the timeline frame rate. Preview profiles cap the long edge and round both dimensions to even pixels. Plain `npm run render` writes `out/standard/<slug>.mp4`. Look for `poster.jpg` and `qa/` beside each encode. `out/master.wav`, `out/stems/*.wav`, `out/events.json` and `out/lyrics.srt` correspond to the latest mix, across profiles. These are working files. Copy approved builds to a separate folder before the next revision.

## Share the project

The project ZIP **always includes `timeline.json`**, including supplied lyrics in cues, even without `--include-media`. It also includes `TREATMENT.md`, `CREDITS.md` and `REVIEW.md` if present at project root. Review the text before sharing.

If the timeline links `music`, `voice` or `hero`, packaging requires `npm run package -- --include-media`. This adds only those linked files from `media/`. Share only what you have permission to redistribute. Keep private projects and `media/` out of public repositories.

## Your own track

Place a local audio file directly in `media/`, e.g. `media/song.wav`. Set `music` to that relative path and `score` to `off`. `trim` skips seconds from the beginning of the song. `gain` multiplies the song amplitude (0–2). Optional `voice` points to a second recording; `voiceAt` is its film start in seconds. The bed ducks beneath it. Do not keep example sound effects that no longer fit. A short song is padded with silence and a long song is cut to the film. End on an intentional boundary.

Set `bpm` in beats per minute and `beatOffset` in seconds from reviewed analysis. Check for half/double time. The project uses one constant grid. Use explicit cue times for tempo shifts. In each scene, `length`, `at`, `until` and `words` are seconds **relative to the scene**, starting at zero. Each `length × fps` must be integral. For example:

```json
{
  "id": "threshold", "length": 4, "world": "grove", "camera": "push",
  "weather": "embers", "actor": "look", "exit": "flare",
  "cues": [{"text": "FIND ME", "at": 0.3, "until": 3.6, "words": [0.3, 1.1], "style": "arc"}],
  "sfx": [{"type": "bell", "at": 1.1, "gain": 0.6}]
}
```

`tools/timeline.js` lists the exact supported choices. Locked fonts cover Latin; confirm glyphs before using other scripts. For custom sets and letters see `engine/worlds.js` and `engine/letters.js`. Use time and seeded randomness, never accumulated deltas. If you add custom non-JS assets, extend both the local route in `tools/capture.js` and the include list in `tools/finish.js`.

- Set `hero` on the film to an image like `media/cover.png`. Enable it in specific scenes with `"hero": "spin"`, `"land"` or `"float"` for an animated framed object. Its back is a decorative design. Check occlusion if a character also appears.
- Use `"loop": true` with a non-cut final exit to wrap the last mask into the opening. Match musical boundaries manually.
- A scene `path` overrides its `camera` preset with ordered `[progress, x,y,z, aimX,aimY,aimZ, rollDegrees, fovDegrees]` keys. Set first progress to 0 and last to 1; FOV 15–100°. Example: `[[0,-1,4,12,0,3,0,0,42],[1,1,3,10,0,3,0,0,42]]`.
- In a lyric cue use `anchor: [x,y,z,yawDegrees,pitchDegrees,rollDegrees,scale]` instead of `y` to pin the words into the set. The checked board reports approximate occlusion for settled samples in `out/board.json`.

## Review and recovery

- A cached render resumes from saved checkpoints after interruptions. Same command, same project. Do not run two renders in the same folder. Add `--rebuild` after graphics driver changes, suspected cache issues or new custom dependencies.
- Frame PNGs can use **many gigabytes** for long or high-resolution films. Estimate storage with a representative still × frame count and allow extra space for five 48 kHz stereo stems and encoding. Remove `out/cache/` after release if frame reuse is no longer needed.
- No browser? Run `npm run setup` with the same user and environment. On a black frame or WebGL context loss, run `npm run doctor`, try draft and one worker, check memory and graphics support. If text clips, shorten a line, reduce the camera move or change `y` before rendering again.
- Review the **current report's** sheets in order. Automated checks catch some faults, not depth occlusion, every font issue, flash safety or emotional timing. Check a complete playback with sound. A failed candidate isn't approved; a previous MP4 may still exist.
