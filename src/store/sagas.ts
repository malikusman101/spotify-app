import { all } from "@redux-saga/core/effects";

import authSaga from "../containers/auth/authSagas";
import playlistsSaga from "../containers/playlists/sagas";
import searchSaga from "../containers/search/saga";

export default function* rootSaga() {
  yield all([authSaga(),
  playlistsSaga(),
  searchSaga()
  ]);
}
