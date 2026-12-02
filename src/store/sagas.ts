import { all } from "@redux-saga/core/effects";

import authSaga from "../containers/auth/authSagas";
import playlistsSaga from "../containers/playlists/sagas";

export default function* rootSaga() {
  yield all([authSaga(),
  playlistsSaga(),
  ]);
}
