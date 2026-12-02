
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

        {status === RequestStatus.PENDING && (
          <p>Loading your playlists...</p>
        )}

        {status === RequestStatus.ERROR && (
          <p>Error: {error}</p>
        )}

        {status === RequestStatus.SUCCESS && playlists.length === 0 && (
          <p>You don't have any playlists yet.</p>
        )}

        {status === RequestStatus.SUCCESS && playlists.length > 0 && (
          <ul>
            {playlists.map((playlist) => (
              <li key={playlist.id}>
                {playlist.imageUrl && (
                  <img
                    src={playlist.imageUrl}
                    alt=""
                    width="60"
                    height="60"
                  />
                )}

                <h3>{playlist.name}</h3>
                <p>{playlist.description || "No description"}</p>
                <p>{playlist.trackCount} tracks</p>
              </li>
            ))}
          </ul>
        )}
      </header>
    </div>
  );
};

export default App;
