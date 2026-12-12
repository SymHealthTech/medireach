"use client";

import { createContext, useContext } from "react";
import {
  addPaymentAction,
  addVisitAction,
  changeDeskPasswordAction,
  createDeskUserAction,
  deleteDeskUserAction,
  patientHistoryAction,
  queueAction,
  removePaymentAction,
  removeVisitAction,
  saveVisitTypesAction,
  searchPatientsAction,
  setCancelledAction,
  setCheckedAction,
  setDeskFeesAction,
  updatePatientAction,
  updateVisitAction,
} from "@/app/practice-actions";

/**
 * Everything the appointment screens send to the server, in one object.
 * Real dashboards use the server actions (the default); the demo
 * dashboards (/sample/…/admin) provide an in-browser copy that changes
 * fictional data and saves nothing (components/practice/DemoPractice.tsx).
 */
export const SERVER_PRACTICE_API = {
  addPaymentAction,
  addVisitAction,
  changeDeskPasswordAction,
  createDeskUserAction,
  deleteDeskUserAction,
  patientHistoryAction,
  queueAction,
  removePaymentAction,
  removeVisitAction,
  saveVisitTypesAction,
  searchPatientsAction,
  setCancelledAction,
  setCheckedAction,
  setDeskFeesAction,
  updatePatientAction,
  updateVisitAction,
};

export type PracticeApi = typeof SERVER_PRACTICE_API;

const PracticeApiContext = createContext<PracticeApi>(SERVER_PRACTICE_API);

export const PracticeApiProvider = PracticeApiContext.Provider;

export function usePracticeApi(): PracticeApi {
  return useContext(PracticeApiContext);
}
