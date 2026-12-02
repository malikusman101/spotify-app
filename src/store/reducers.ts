import { combineReducers } from "redux";

import authentication from "../containers/auth/slice";
import playlists from "../containers/playlists/slice";
import searchReducer from "../containers/search/slice";

const rootReducer = combineReducers({
  authentication,
  playlists,
  search: searchReducer
});

export default rootReducer;
