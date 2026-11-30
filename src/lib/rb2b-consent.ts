import { canTrack, readChoice } from "./consent";

/** Visitor identification requires explicit advertising permission in every region. */
export async function canLoadRB2B(): Promise<boolean> {
  return readChoice("advertising") === "granted" && await canTrack("advertising");
}