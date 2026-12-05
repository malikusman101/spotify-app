# Soundspace — AppTweak Frontend Challenge

A simplified Spotify client built with React, TypeScript, Redux Toolkit and redux-saga.

The UI is MUI, chosen so the time went into behaviour and state rather than rebuilding dialogs,
inputs and a theme from scratch.

## What's implemented

All five mandatory features:

- Create a playlist with a name and optional description
- Select a playlist and see its tracks
- Search for tracks and browse the results
- Add a search result to the selected playlist
- Remove a track from a playlist

And these extras, each on its own branch:

- Web Playback SDK player: play/pause, next/previous, seek, volume. Needs a Premium account.
- Edit a playlist's name and description
- Delete a playlist, behind a confirmation dialog
- Dark and light mode, remembered in `localStorage`
- Paginated search with a debounced input and de-duplicated results
- Responsive layout: one column on phones, separate scrolling panes on desktop
- Duplicate-track guard, which rejects the add before any request goes out
- Sort the track list by title, artist, album or duration, either direction

## Auth


The refresh token didn't work, though, so I fixed three things:

- Spotify doesn't always return a new `refresh_token` on a refresh, and `storeToken` wrote the field
  unconditionally. `localStorage` ended up holding the string `"undefined"`.
- The new token was written to `localStorage` but never put into Redux, which is where every saga
  reads it from. The app worked for an hour, then 401'd until you reloaded.
- A failed refresh left `expires_at` in the past, which made the retry delay zero and spun a loop.
  It now reports failure and sends you back through login.

## Setup

Create `.env.local` in the project root:

```
HOST=127.0.0.1
REACT_APP_SPOTIFY_CLIENT_ID=<your Spotify client id>
```

The redirect URI is `http://127.0.0.1:3000`, set in `containers/auth/utils.ts`. It needs to be
registered in the Spotify dashboard for whichever client ID you use.

## Running the project

```bash
corepack enable        # if you don't already have yarn
yarn
yarn start             # http://127.0.0.1:3000
```

```bash
yarn build             # production build
yarn format            # prettier over src
yarn test              # 24 tests
```

## Architecture

Each feature is a container that owns its own state, side effects, selectors and types:

```
src/
├── containers/
│   ├── auth/           from the boilerplate; I only fixed token refresh
│   ├── playlists/      playlists, selected playlist, tracks
│   ├── search/         track search and pagination
│   └── player/         Web Playback SDK integration
├── store/              from the boilerplate; I registered each new slice and saga
├── theme/              MUI theme, palette, typography
└── types/              shared request and status types
```

They all have the same internal shape:

```
slice.ts        actions and synchronous state transitions
sagas.ts        all side effects
selectors.ts    memoised reads via createSelector
types.ts        API response shapes and the local domain model
components/     presentational, props only
```

Work went one feature per branch, fifteen branches merged through their own pull requests:

```
feat/spotify-playlist-fetching      playlists slice, saga, selectors, fetching
feat/playlist-tracks                track list, remove track
feat/search-add-song                paginated search, add to playlist
feat/add-playlist                   create playlist
feat/remove-playlist                delete playlist
feat/theme-update                   theme, dark and light mode
feature/music-player                Web Playback SDK player
feat/edit-playlist                  edit details, play/pause from lists
feat/sort-selected-playlist-track   sort the track list
Bug/refresh-token-loop              undefined refresh token
fix/refresh-token                   refresh retry loop
fix/prevent-duplicate-tracks        duplicate-track guard
fix/get-owner-playlist              only playlists the user can modify
fix/responsive-screen               responsive layout
fix/quick-fixes                     playlist header, search input spacing
```

The `feat/` and `fix/` split is how the work actually went: build something, use it, then fix what
using it turned up.

## Spotify API notes

Spotify reworked the playlist endpoints in February 2026 and this app targets the current API. Worth
knowing, because most tutorials and client libraries still show the old shapes:

- Playlist contents come from `GET /playlists/{id}/items`. `/tracks` is gone.
- Entries are `items[].item`, not `items[].track`.
- Add and remove are `POST` and `DELETE /playlists/{id}/items`.
- Removing a playlist from the library is `DELETE /me/library` with a URI, since
  `DELETE /playlists/{id}/followers` was removed.
- The playlist object has `items.total` where it used to have `tracks.total`.

## AI tool usage

I used AI to go faster
through the parts that are typing rather than thinking. The tool was Claude.

What I decided myself: the folder structure, which container each feature belonged in, what state
each slice needed, and where the line between a saga and a component sits. I track one request
status per operation rather than one per slice, so a failed "add" can't put the playlist list into
an error state. Spotify's payloads get mapped to my own types at the saga boundary. The sorted track
list is derived in a selector instead of being stored.

I also chose the saga effect for every operation by hand:

- Search uses `takeLatest` with a `delay`, so a new keystroke cancels the pending task before its
  request is sent. That covers debouncing and stale responses with one mechanism.
- Pagination uses `takeLeading`, so a double-click can't fetch the same page twice.
- Remove-track can't use `takeLatest`, or deleting two tracks quickly cancels the first mid-flight.

The defaults would have been wrong in all three places. Using the app is what told me that.

Where AI saved real time: scaffolding slices with their many status fields, writing TypeScript
interfaces for Spotify's responses, first drafts of sagas, MUI markup and `sx` styling, and working
out what changed in February 2026 and why some calls returned 403. That last one was the biggest
saving, since most of the documentation I found first described the old API.

Where I had to fix it afterwards, all of which came from running the app rather than reading the
code:

- The search reducer trimmed the query before storing it, while the input was controlled by that
  same value, so every space was erased as you typed it. Multi-word searches were impossible. The
  fix is to normalise where the value is used, not where it's stored.
- The sidebar track count read Spotify's `items.total`, which updates lazily, so it disagreed with
  the visible list after an add or remove. It has to come from the array already fetched.
- Adding `owner` and `collaborative` to a TypeScript interface does nothing at runtime, because
  interfaces are erased at compile time. The filter had to be real code in the saga.

Happy to walk through any file and explain why it's written the way it is.

## Tests

`yarn test` passes: 24 tests across 5 files, aimed at the logic rather than the markup.

- `playlists/slice.test.ts`: switching playlists clears the old tracks, the sort choice is stored
  without touching the track list, and the add and remove statuses go pending, done, then idle
- `playlists/selectors.test.ts`: every sort field, case treated as one alphabet, "Track 2" before
  "Track 10", descending as the exact reverse of ascending, and state never reordered
- `playlists/sagas.test.ts`: `addTrackSaga` stepped one yield at a time, covering each guard, the
  happy path, and what a thrown error becomes
- `search/slice.test.ts`: spaces survive in the query
- `App.test.tsx`: the app mounts without crashing


## Requirements checklist

- React with function components: throughout
- TypeScript: `tsc --noEmit` passes clean
- Redux Toolkit: one slice per feature
- redux-saga: all side effects
- Git repository with tracked work: 15 branches via pull requests
- AI usage documented: above
