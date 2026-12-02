
import "./App.css";

import { FC, ReactElement, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { AppDispatch } from "./store/store";

import { selectUser } from "./containers/auth/selectors";

import {
  selectPlaylists,
  selectPlaylistsStatus,
  selectPlaylistsError
} from "./containers/playlists/selectors";

import { fetchPlaylists } from "./containers/playlists/slice";
import { RequestStatus } from "./types/requests";
import PlaylistScreen from "./containers/playlists/PlaylistScreen";

const App: FC = (): ReactElement => {
  const dispatch = useDispatch<AppDispatch>();

  const user = useSelector(selectUser);

  const playlists = useSelector(selectPlaylists);
  const status = useSelector(selectPlaylistsStatus);
  const error = useSelector(selectPlaylistsError);

  useEffect(() => {
    if (user) {
      dispatch(fetchPlaylists());
    }
  }, [user, dispatch]);

  return (
    <div className="App">
      <header className="App-header">
        <h1>My Spotify Playlists</h1>
  
        {user && <p>Welcome, {user.userName}</p>}
  
        <PlaylistScreen />
      </header>
    </div>
  );
};

export default App;
