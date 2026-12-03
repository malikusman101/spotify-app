import { combineReducers } from "redux";

import authentication from "../containers/auth/slice";
import playlists from "../containers/playlists/slice";
import searchReducer from "../containers/search/slice";
import player from "../containers/player/slice";

const rootReducer = combineReducers({
  authentication,
  playlists,
  search: searchReducer,
  player
});

export default rootReducer;
