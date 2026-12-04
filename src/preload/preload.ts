import { contextBridge } from "electron";
import type { StudioApi } from "../shared/contract/studio-api";
import type { Unsubscribe } from "../shared/contract/studio-live";
import { RunDetailErrorCode } from "../shared/domain/enums/runs/run-detail-error-codes";
import { err } from "../shared/domain/result";

const unsubscribeNothing: Unsubscribe = () => {};

// The renderer gets named, read-only capabilities only: never ipcRenderer or Node APIs.
const studioApi = {
  versions: Object.freeze({
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
  }),
  // Subscribe to nothing and never call back, so nothing pretends to have data; getRunDetail
  // answers err. Day 2 replaces them with ipcRenderer-backed members through channels.ts
  // (07 §2 row 13).
  onRunsUpdated: () => unsubscribeNothing,
  onIssuesUpdated: () => unsubscribeNothing,
  onLogLines: () => unsubscribeNothing,
  setVisible: () => {},
  getRunDetail: () =>
    Promise.resolve(
      Object.freeze(
        err(
          Object.freeze({
            code: RunDetailErrorCode.NotImplemented,
            message: "getRunDetail is not implemented until Day 2.",
          }),
        ),
      ),
    ),
} satisfies StudioApi;

contextBridge.exposeInMainWorld("studio", studioApi);
