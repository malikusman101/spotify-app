
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { ErrorPayload, RequestStatus } from "../../types/requests";
import { Playlist } from "./types";

interface PlaylistsState {
  items: Playlist[];
  status: RequestStatus;
  error?: string;
}

const initialState: PlaylistsState = {
  items: [],
  status: RequestStatus.IDLE
};

const playlistsSlice = createSlice({
  name: "playlists",
  initialState,
  reducers: {
    fetchPlaylists: (state) => {
      state.status = RequestStatus.PENDING;
      state.error = undefined;
    },

    fetchPlaylistsSuccess: (state, action: PayloadAction<Playlist[]>) => {
      state.status = RequestStatus.SUCCESS;
      state.items = action.payload;
      state.error = undefined;
    },

    fetchPlaylistsFailed: (state, action: PayloadAction<ErrorPayload>) => {
      state.status = RequestStatus.ERROR;
      state.error = action.payload.message;
    }
  }
});

export const {
  fetchPlaylists,
  fetchPlaylistsSuccess,
  fetchPlaylistsFailed
} = playlistsSlice.actions;

export default playlistsSlice.reducer;
