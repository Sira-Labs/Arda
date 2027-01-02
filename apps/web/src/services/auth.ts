/**
 * Sign-in against ʿArḍa's API (ADR-0004, the same flow as Suffa): a magic link by mail, the
 * six-digit code from the same mail, or a passkey (services/passkeys.ts). The session is an
 * httpOnly cookie on the same origin; nothing about it is stored by scripts.
 */
import type { PageRun } from '@arda/quran';
import type { RuleId } from '@arda/tajweed';
import type { CardId } from '@/content/units';
import type { Language } from '@/i18n/languages';
import type { RemarkId } from '@/i18n/messages';
import { apiRequest, type ApiResult, type Fetch } from './api/request';

export type Role = 'student' | 'teacher' | 'admin';

/** The signed-in person as GET /api/v1/me returns them. */
export interface Me {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  timeZone: string | null;
  /** Null until chosen; the app then uses the browser's language (ADR-0020). */
  language: Language | null;
}

/** The second factor (TOTP) of the signed-in person; admins need it (ADR-0005). */
export interface SecondFactorStatus {
  enabled: boolean;
  /** This session confirmed a code recently. */
  confirmed: boolean;
}

/** A person as the admin area lists them. */
export interface AdminUser {
  id: string;
  email: string | null;
  name: string | null;
  role: Role;
  emailVerified: boolean;
  disabled: boolean;
  createdAt: string;
}

/** One audit-log entry as the admin page lists it (api `AuditRecord`). */
export interface AuditEntry {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  /** The person the entry is about, when that is someone and the account still exists. */
  subjectEmail: string | null;
  halaqaName: string | null;
  action: string;
  targetType: string;
  targetId: string;
  details: Record<string, unknown>;
  ipAddress: string | null;
  createdAt: string;
}

/** A device (session) as the account page lists it. */
export interface Device {
  id: string;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  userAgent: string | null;
  current: boolean;
}

/** Only paths inside the app are sent as the place to return to after the link. */
export function safeReturnPath(value: string | null | undefined): string {
  return value && /^\/(?![/\\])/.test(value) ? value : '/';
}

/** The api's answer for a written remark (apps/api/src/translation/service.ts). */
export type TranslateOutcome =
  | { status: 'original'; text: string }
  | { status: 'translated'; text: string; model: string; cached: boolean }
  | { status: 'unavailable'; reason: 'not_configured' | 'limit' | 'refused' | 'failed' };

/** A ḥalaqa in "my ḥalaqāt" (apps/api/src/halaqat/repository.ts). */
export interface HalaqaSummary {
  id: string;
  name: string;
  oneToOne: boolean;
  role: 'teacher' | 'student';
  status: 'pending' | 'active';
  teacherName: string | null;
  students: number;
  /** Only the teacher sees how many wait for approval. */
  pending: number | null;
}

export interface HalaqaMember {
  userId: string;
  name: string | null;
  email: string | null;
  role: 'teacher' | 'student';
  status: 'pending' | 'active';
  joinedAt: string;
}

export interface HalaqaDetail {
  id: string;
  name: string;
  oneToOne: boolean;
  teacherName: string | null;
  createdAt: string;
}

/** GET /halaqat/:id: students see the ḥalaqa; its teacher also the members and the link. */
export type HalaqaView =
  | { role: 'student'; halaqa: HalaqaDetail }
  | {
      role: 'teacher';
      halaqa: HalaqaDetail;
      members: HalaqaMember[];
      invite: { createdAt: string; expiresAt: string } | null;
    };

export interface InvitePreview {
  halaqaId: string;
  name: string;
  oneToOne: boolean;
  teacherName: string | null;
}

export type AssignmentKind = 'learn' | 'read' | 'recite' | 'practise';

/** Consecutive āyāt of one sūra (`AyaRange` in @arda/quran). */
export interface AssignmentRange {
  sura: number;
  from: number;
  to: number;
  /** Word `from` of āya `from` to word `to` of āya `to`, from 1 (S3.2); absent: whole āyāt. */
  words?: { from: number; to: number };
}

/** What every view of an assignment shows (spec T2, ADR-0014). */
export interface AssignmentBase {
  id: string;
  kind: AssignmentKind;
  /** The one student it is for, or `null` for the whole ḥalaqa. */
  studentId: string | null;
  range: AssignmentRange | null;
  /** Pages of a printed muṣḥaf instead of a range ("read pages 8–9"); never both. */
  pages: PageRun | null;
  focusRule: RuleId | null;
  repetitions: number | null;
  note: string | null;
  /** `YYYY-MM-DD`. */
  dueOn: string;
  createdAt: string;
}

/** An assignment as the student it is for sees it. */
export interface StudentAssignment extends AssignmentBase {
  halaqaId: string;
  halaqaName: string;
  fromName: string | null;
  doneAt: string | null;
}

/** An assignment as its teacher sees it: for whom, and who is done. */
export interface TeacherAssignment extends AssignmentBase {
  studentName: string | null;
  targets: number;
  done: { userId: string; name: string | null; email: string | null; doneAt: string }[];
}

export type AssignmentPage =
  | { role: 'teacher'; assignments: TeacherAssignment[]; more: boolean }
  | { role: 'student'; assignments: StudentAssignment[]; more: boolean };

export interface NewAssignment {
  kind: AssignmentKind;
  studentId: string | null;
  range: AssignmentRange | null;
  pages: PageRun | null;
  focusRule: RuleId | null;
  repetitions: number | null;
  note: string | null;
  dueOn: string;
}

const HALAQAT = '/api/v1/halaqat';

/** What a recitation recites: āyāt of one sūra. */
export interface RecitedRange {
  sura: number;
  from: number;
  to: number;
}

export type Verdict = 'good' | 'again';

/** A word the teacher marked: the `word`-th word of āya `aya` of the recited sūra. */
export interface WordMark {
  aya: number;
  word: number;
  /** The rule it was about, if the teacher said (ADR-0026 update). */
  topic?: RuleTopic | null;
}

/** The teacher's spoken answer; its sound is served by its own route. */
export interface VoiceNoteInfo {
  mime: string;
  bytes: number;
  durationMs: number;
}

/** A voice note to send: its sound and its length. */
export interface VoiceNoteUpload {
  blob: Blob;
  mime: string;
  durationMs: number;
}

/** A written remark for its reader (apps/api/src/recordings/routes.ts). */
export type NoteTranslation = (
  | { status: 'original' }
  | { status: 'translated'; text: string; language: Language }
  | { status: 'unavailable'; reason: 'not_configured' | 'limit' | 'refused' | 'failed' }
) & {
  /** The moment of the answer it is about (`RecitationReview.reviewedAt`). */
  reviewedAt?: string;
};

/** The teacher's answer to a recitation (apps/api/src/recordings/repository.ts). */
export interface RecitationReview {
  verdict: Verdict;
  remark: RemarkId | null;
  note: string | null;
  /**
   * The language the written remark was written in; null or absent when unknown or without
   * one (an answer the teacher's own page has just built does not carry it).
   */
  noteLanguage?: Language | null;
  /** Words that need work, in reading order. */
  marks: WordMark[];
  voiceNote: VoiceNoteInfo | null;
  reviewerName: string | null;
  reviewedAt: string;
}

interface RecitationBase {
  id: string;
  halaqaId: string;
  assignmentId: string | null;
  range: RecitedRange;
  mime: string;
  bytes: number;
  durationMs: number;
  createdAt: string;
  review: RecitationReview | null;
}

/** One of the student's own recitations. */
export interface OwnRecitation extends RecitationBase {
  halaqaName: string;
}

/**
 * A word the speech check would have the teacher listen to again, and the rule it is about
 * (ADR-0013). A hint, never a verdict; the api gives it to the ḥalaqa's teachers only.
 */
export interface CheckHint {
  aya: number;
  word: number;
  topic: RuleTopic;
}

/** A recitation in a teacher's queue. */
export interface QueuedRecitation extends RecitationBase {
  studentId: string;
  studentName: string | null;
  studentEmail: string | null;
  /** The speech check's hints in reading order; missing or empty when it has none. */
  hints?: CheckHint[];
}

export interface RecitationPage<T> {
  recordings: T[];
  more: boolean;
}

/** A take to send: its sound and what it recites. */
export interface RecitationUpload {
  clientId: string;
  halaqaId: string;
  assignmentId: string | null;
  range: RecitedRange;
  mime: string;
  durationMs: number;
  blob: Blob;
}

/** Where an ʿarḍ log entry came from: an answered recording, or the ḥalaqa itself. */
export type ArdaSource = 'recording' | 'in_person';

/** One recitation in the ʿarḍ log (spec T4, ADR-0025; apps/api/src/ardaLog). */
export interface ArdaEntry {
  id: string;
  halaqaId: string;
  studentId: string;
  studentName: string | null;
  range: RecitedRange;
  /** `YYYY-MM-DD`. */
  recitedOn: string;
  verdict: Verdict;
  remark: RemarkId | null;
  note: string | null;
  marks: WordMark[];
  source: ArdaSource;
  recordingId: string | null;
  writtenByName: string | null;
  createdAt: string;
}

/** How often a sūra was recited, when last and with what verdict. */
export interface ArdaSuraSummary {
  sura: number;
  times: number;
  lastOn: string;
  lastVerdict: Verdict;
}

export interface StudentArdaSummary extends ArdaSuraSummary {
  studentId: string;
  studentName: string | null;
}

export interface OwnArdaSummary extends ArdaSuraSummary {
  halaqaId: string;
  halaqaName: string;
}

/** A recitation the sheikh heard face to face. */
export interface NewArdaEntry {
  studentId: string;
  range: RecitedRange;
  recitedOn: string;
  verdict: Verdict;
  remark: RemarkId | null;
  note: string | null;
}

/** What a struggle is about: a rule card of the path, madd, or the letters' articulation. */
export type RuleTopic = CardId | 'madd' | 'makhraj';

/** The opt-in for measuring the speech check (S6.2): separate from the consent to record. */
export interface SpeechEvaluation {
  /** Whether a speech check is running at all; without one there is nothing to opt in to. */
  available: boolean;
  optedIn: boolean;
  since: string | null;
}

/** The check and the teacher on one rule, for one model: counts of words (ADR-0013). */
export interface SpeechAgreement {
  model: string;
  topic: RuleTopic;
  bothCheck: number;
  bothGood: number;
  falseAlarms: number;
  misses: number;
  /** Marked for another rule or for none he named: not compared. */
  unclear: number;
  /** Marked for this rule, not judged by the check. */
  unheard: number;
  /** The words compared. */
  occurrences: number;
  /** The share they agree on; `null` before anything was compared. */
  agreement: number | null;
  reachesGate: boolean;
}

export interface SpeechAgreementReport {
  recordings: number;
  students: number;
  gate: { occurrences: number; agreement: number };
  rows: SpeechAgreement[];
}

/** One student and a topic they still struggle with (spec T5, ADR-0026). */
export interface Struggle {
  studentId: string;
  studentName: string | null;
  topic: RuleTopic;
  /** Practice cards on it still in box 1 or 2. */
  openCards: number;
  lapses: number;
  /** The teachers' remarks on it in the window. */
  remarks: number;
  /** The words they marked for it in the window. */
  marks: number;
  /** The day of the last remark or mark. */
  lastNotedOn: string | null;
}

/** The review deck as the account stores it (ADR-0022): cards as a list. */
export interface ProgressPayload {
  cards: unknown[];
  bestTimes: Record<string, number>;
  /** The page last read per muṣḥaf script: `{ script, page, at }`. */
  places?: unknown[];
  /** The study notes of "Mein Lernplan", deleted ones as tombstones. */
  notes?: unknown[];
  /** What the student knows by heart (ADR-0028), removed passages included. */
  passages?: unknown[];
  /** Sent: events the account has not confirmed; answered: events after `since` (ADR-0023). */
  events?: unknown[];
  /** The last sequence number this device has seen. */
  since?: number;
  /** In the answer: another page of events follows. */
  more?: boolean;
}

export class AuthClient {
  constructor(private readonly fetchImpl: Fetch = (...args) => fetch(...args)) {}

  /** The signed-in person, null when nobody is signed in (401) or sign-in is off (404). */
  async me(): Promise<ApiResult<Me | null>> {
    const result = await apiRequest<Me>(this.fetchImpl, '/api/v1/me');
    if (!result.ok && (result.status === 401 || result.status === 404)) {
      return { ok: true, value: null };
    }
    return result;
  }

  /**
   * Mails a sign-in link (and code) to `email` in `language` (the mail follows the language
   * chosen on this page); the link returns to `returnTo`.
   */
  requestLink(
    email: string,
    language: Language,
    returnTo?: string
  ): Promise<ApiResult<unknown>> {
    return apiRequest(this.fetchImpl, '/api/v1/auth/sign-in/magic-link', {
      method: 'POST',
      body: JSON.stringify({
        email: email.trim(),
        callbackURL: safeReturnPath(returnTo),
        errorCallbackURL: '/anmelden?fehler=link',
        metadata: { language },
      }),
    });
  }

  /** Signs this browser in with the six-digit code from the mail. */
  enterCode(email: string, code: string): Promise<ApiResult<unknown>> {
    return apiRequest(this.fetchImpl, '/api/v1/auth/sign-in/email-otp', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim(), otp: code.replace(/\D/g, '') }),
    });
  }

  /** Stores the person's language on the account (interface, mails, translations). */
  saveLanguage(language: Language): Promise<ApiResult<unknown>> {
    return apiRequest(this.fetchImpl, '/api/v1/account/settings', {
      method: 'PATCH',
      body: JSON.stringify({ language }),
    });
  }

  /** What a student reading `to` will see for a written remark (teachers only, ADR-0020). */
  translate(input: {
    text: string;
    from: Language;
    to: Language;
  }): Promise<ApiResult<TranslateOutcome>> {
    return apiRequest(this.fetchImpl, '/api/v1/translations', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  signOut(): Promise<ApiResult<unknown>> {
    return apiRequest(this.fetchImpl, '/api/v1/auth/sign-out', {
      method: 'POST',
      body: '{}',
    });
  }

  /**
   * Sends this device's deck as `userId`'s; the answer is the account's deck merged with it
   * (ADR-0022). Refused (409 `other_account`) when the session now belongs to someone else.
   */
  syncProgress(
    deck: ProgressPayload,
    userId: string
  ): Promise<ApiResult<ProgressPayload>> {
    return apiRequest(this.fetchImpl, '/api/v1/progress/sync', {
      method: 'POST',
      body: JSON.stringify({ ...deck, userId }),
    });
  }

  /** The ḥalaqāt the signed-in person belongs to, pending ones included (spec T1). */
  halaqat(): Promise<ApiResult<{ halaqat: HalaqaSummary[] }>> {
    return apiRequest(this.fetchImpl, HALAQAT);
  }

  createHalaqa(name: string, oneToOne: boolean): Promise<ApiResult<{ id: string }>> {
    return apiRequest(this.fetchImpl, HALAQAT, {
      method: 'POST',
      body: JSON.stringify({ name, oneToOne }),
    });
  }

  halaqa(id: string): Promise<ApiResult<HalaqaView>> {
    return apiRequest(this.fetchImpl, `${HALAQAT}/${encodeURIComponent(id)}`);
  }

  /** A new invite link's token (shown once); the previous link stops working. */
  newInvite(id: string): Promise<ApiResult<{ token: string; expiresAt: string }>> {
    return apiRequest(this.fetchImpl, `${HALAQAT}/${encodeURIComponent(id)}/invites`, {
      method: 'POST',
      body: '{}',
    });
  }

  revokeInvites(id: string): Promise<ApiResult<unknown>> {
    return apiRequest(this.fetchImpl, `${HALAQAT}/${encodeURIComponent(id)}/invites`, {
      method: 'DELETE',
    });
  }

  approveMember(id: string, userId: string): Promise<ApiResult<unknown>> {
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(id)}/members/${encodeURIComponent(userId)}/approve`,
      { method: 'POST', body: '{}' }
    );
  }

  removeMember(id: string, userId: string): Promise<ApiResult<unknown>> {
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(id)}/members/${encodeURIComponent(userId)}`,
      { method: 'DELETE' }
    );
  }

  leaveHalaqa(id: string): Promise<ApiResult<unknown>> {
    return apiRequest(this.fetchImpl, `${HALAQAT}/${encodeURIComponent(id)}/membership`, {
      method: 'DELETE',
    });
  }

  /** Where an invite link leads; the token travels in the body, never in a URL. */
  previewInvite(token: string): Promise<ApiResult<{ halaqa: InvitePreview }>> {
    return apiRequest(this.fetchImpl, `${HALAQAT}/invites/preview`, {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  joinHalaqa(
    token: string
  ): Promise<
    ApiResult<{ halaqa: { id: string; name: string }; status: 'pending' | 'active' }>
  > {
    return apiRequest(this.fetchImpl, `${HALAQAT}/join`, {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  /** What the signed-in student still has to do, across their ḥalaqāt, soonest due first. */
  openAssignments(): Promise<ApiResult<{ assignments: StudentAssignment[] }>> {
    return apiRequest(this.fetchImpl, '/api/v1/assignments');
  }

  /** A page of the ḥalaqa's assignments; pass the last id shown to get older ones. */
  assignments(halaqaId: string, before?: string): Promise<ApiResult<AssignmentPage>> {
    const query = before ? `?before=${encodeURIComponent(before)}` : '';
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/assignments${query}`
    );
  }

  giveAssignment(
    halaqaId: string,
    assignment: NewAssignment
  ): Promise<ApiResult<{ id: string }>> {
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/assignments`,
      {
        method: 'POST',
        body: JSON.stringify(assignment),
      }
    );
  }

  removeAssignment(halaqaId: string, id: string): Promise<ApiResult<unknown>> {
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/assignments/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  }

  /** Marks the student's assignment done (`true`), or takes the mark back. */
  markAssignment(
    halaqaId: string,
    id: string,
    done: boolean
  ): Promise<ApiResult<unknown>> {
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/assignments/${encodeURIComponent(id)}/done`,
      done ? { method: 'PUT', body: '{}' } : { method: 'DELETE' }
    );
  }

  /**
   * Sends a take to the ḥalaqa: the sound as the body, what it recites in the query. The same
   * client id again returns the stored one, so the outbox may retry safely.
   */
  async sendRecitation(take: RecitationUpload): Promise<ApiResult<{ id: string }>> {
    const query = new URLSearchParams({
      clientId: take.clientId,
      sura: String(take.range.sura),
      from: String(take.range.from),
      to: String(take.range.to),
      durationMs: String(Math.max(1, Math.round(take.durationMs))),
      ...(take.assignmentId ? { assignment: take.assignmentId } : {}),
    });
    let response: Response;
    try {
      response = await this.fetchImpl(
        `${HALAQAT}/${encodeURIComponent(take.halaqaId)}/recordings?${query.toString()}`,
        {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': take.mime },
          body: take.blob,
        }
      );
    } catch {
      return { ok: false, status: 0, code: 'offline' };
    }
    const body = (await response.json().catch(() => null)) as {
      id?: string;
      error?: string;
    } | null;
    if (!response.ok)
      return { ok: false, status: response.status, code: body?.error ?? '' };
    return { ok: true, value: { id: body?.id ?? '' } };
  }

  /** The signed-in student's recitations, newest first. */
  myRecitations(before?: string): Promise<ApiResult<RecitationPage<OwnRecitation>>> {
    const query = before ? `?before=${encodeURIComponent(before)}` : '';
    return apiRequest(this.fetchImpl, `/api/v1/recordings${query}`);
  }

  /**
   * The sheikh's written remark on one of the student's recitations in the language the app
   * is shown in: a machine translation, his own words when none is needed, or why none can
   * be had (spec T6).
   */
  translateNote(id: string, to: Language): Promise<ApiResult<NoteTranslation>> {
    return apiRequest(
      this.fetchImpl,
      `/api/v1/recordings/${encodeURIComponent(id)}/note-translation`,
      { method: 'POST', body: JSON.stringify({ to }) }
    );
  }

  deleteRecitation(id: string): Promise<ApiResult<unknown>> {
    return apiRequest(this.fetchImpl, `/api/v1/recordings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }

  /** Where the student hears their own recitation (same origin, the session cookie). */
  ownRecitationAudio(id: string): string {
    return `/api/v1/recordings/${encodeURIComponent(id)}/audio`;
  }

  /** The ḥalaqa's recitations: those waiting first. */
  recitationQueue(
    halaqaId: string,
    before?: string
  ): Promise<ApiResult<RecitationPage<QueuedRecitation>>> {
    const query = before ? `?before=${encodeURIComponent(before)}` : '';
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/recordings${query}`
    );
  }

  /** Where a teacher hears a recitation sent to the ḥalaqa. */
  queuedRecitationAudio(halaqaId: string, id: string): string {
    return `${HALAQAT}/${encodeURIComponent(halaqaId)}/recordings/${encodeURIComponent(id)}/audio`;
  }

  reviewRecitation(
    halaqaId: string,
    id: string,
    review: {
      verdict: Verdict;
      remark: RemarkId | null;
      note: string | null;
      marks: readonly WordMark[];
    }
  ): Promise<ApiResult<unknown>> {
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/recordings/${encodeURIComponent(id)}/review`,
      { method: 'PUT', body: JSON.stringify(review) }
    );
  }

  /** Keeps the teacher's voice note with their answer, replacing an earlier one. */
  async saveVoiceNote(
    halaqaId: string,
    id: string,
    note: VoiceNoteUpload
  ): Promise<ApiResult<unknown>> {
    const durationMs = String(Math.max(1, Math.round(note.durationMs)));
    let response: Response;
    try {
      response = await this.fetchImpl(
        `${this.voiceNotePath(halaqaId, id)}?durationMs=${durationMs}`,
        {
          method: 'PUT',
          credentials: 'same-origin',
          headers: { 'content-type': note.mime },
          body: note.blob,
        }
      );
    } catch {
      return { ok: false, status: 0, code: 'offline' };
    }
    if (response.ok) return { ok: true, value: null };
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    return { ok: false, status: response.status, code: body?.error ?? '' };
  }

  removeVoiceNote(halaqaId: string, id: string): Promise<ApiResult<unknown>> {
    return apiRequest(this.fetchImpl, this.voiceNotePath(halaqaId, id), {
      method: 'DELETE',
    });
  }

  /** Where a teacher hears the voice note on a recitation of the ḥalaqa. */
  queuedVoiceNote(halaqaId: string, id: string): string {
    return this.voiceNotePath(halaqaId, id);
  }

  /** Where the student hears the teacher's voice note on their recitation. */
  ownVoiceNote(id: string): string {
    return `/api/v1/recordings/${encodeURIComponent(id)}/voice-note`;
  }

  private voiceNotePath(halaqaId: string, id: string): string {
    return `${HALAQAT}/${encodeURIComponent(halaqaId)}/recordings/${encodeURIComponent(id)}/voice-note`;
  }

  /** The ḥalaqa's ʿarḍ log per student and sūra. */
  ardaSummary(halaqaId: string): Promise<ApiResult<{ summary: StudentArdaSummary[] }>> {
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/arda-log/summary`
    );
  }

  /** One student's ʿarḍ log entries, newest first. */
  ardaEntries(
    halaqaId: string,
    studentId: string,
    before?: string
  ): Promise<ApiResult<{ entries: ArdaEntry[]; more: boolean }>> {
    const query = new URLSearchParams({
      student: studentId,
      ...(before ? { before } : {}),
    });
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/arda-log?${query.toString()}`
    );
  }

  writeArdaEntry(
    halaqaId: string,
    entry: NewArdaEntry
  ): Promise<ApiResult<{ id: string }>> {
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/arda-log`,
      {
        method: 'POST',
        body: JSON.stringify(entry),
      }
    );
  }

  removeArdaEntry(halaqaId: string, id: string): Promise<ApiResult<unknown>> {
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/arda-log/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  }

  /** Who in the ḥalaqa still struggles with which rule; remarks counted from `since`. */
  ruleStruggles(
    halaqaId: string
  ): Promise<ApiResult<{ since: string; struggles: Struggle[] }>> {
    return apiRequest(this.fetchImpl, `${HALAQAT}/${encodeURIComponent(halaqaId)}/rules`);
  }

  /** Whether my recitations may count in measuring the speech check (S6.2, ADR-0013). */
  speechEvaluation(): Promise<ApiResult<SpeechEvaluation>> {
    return apiRequest(this.fetchImpl, '/api/v1/speech/evaluation');
  }

  /** Gives that opt-in or takes it back. */
  setSpeechEvaluation(optedIn: boolean): Promise<ApiResult<unknown>> {
    return apiRequest(this.fetchImpl, '/api/v1/speech/evaluation', {
      method: 'PUT',
      body: JSON.stringify({ optedIn }),
    });
  }

  /** The speech check against the teacher's marks in a ḥalaqa, per model and rule. */
  speechAgreement(halaqaId: string): Promise<ApiResult<SpeechAgreementReport>> {
    return apiRequest(
      this.fetchImpl,
      `${HALAQAT}/${encodeURIComponent(halaqaId)}/speech/agreement`
    );
  }

  /** The signed-in student's own ʿarḍ log per ḥalaqa and sūra. */
  myArdaSummary(): Promise<ApiResult<{ summary: OwnArdaSummary[] }>> {
    return apiRequest(this.fetchImpl, '/api/v1/arda-log/summary');
  }

  devices(): Promise<ApiResult<{ sessions: Device[] }>> {
    return apiRequest(this.fetchImpl, '/api/v1/account/sessions');
  }

  endOtherDevices(): Promise<ApiResult<{ revoked: number }>> {
    return apiRequest(this.fetchImpl, '/api/v1/account/sessions/revoke-others', {
      method: 'POST',
      body: '{}',
    });
  }

  secondFactor(): Promise<ApiResult<SecondFactorStatus>> {
    return apiRequest(this.fetchImpl, '/api/v1/account/2fa');
  }

  /** Starts setting up the second factor: the authenticator app's link and its secret. */
  setUpSecondFactor(): Promise<ApiResult<{ uri: string; secret: string }>> {
    return apiRequest(this.fetchImpl, '/api/v1/account/2fa/setup', {
      method: 'POST',
      body: '{}',
    });
  }

  /** A code from the authenticator app: enables a new setup and confirms this session. */
  confirmSecondFactor(code: string): Promise<ApiResult<unknown>> {
    return apiRequest(this.fetchImpl, '/api/v1/account/2fa/confirm', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  }

  /** People, newest first, optionally searched by address or name (admins). */
  adminUsers(
    search: string,
    cursor?: string
  ): Promise<ApiResult<{ users: AdminUser[]; next: string | null }>> {
    const query = new URLSearchParams();
    if (search.trim()) query.set('q', search.trim());
    if (cursor) query.set('cursor', cursor);
    const suffix = query.size ? `?${query.toString()}` : '';
    return apiRequest(this.fetchImpl, `/api/v1/admin/users${suffix}`);
  }

  /** Changes a person's role or blocks them (admins; audit-logged by the api). */
  updateUser(
    id: string,
    change: { role?: Role; disabled?: boolean }
  ): Promise<ApiResult<AdminUser>> {
    return apiRequest(this.fetchImpl, `/api/v1/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(change),
    });
  }

  /** The audit log, newest first; `before` is the previous page's `next` (admins). */
  adminAudit(
    before?: string
  ): Promise<ApiResult<{ entries: AuditEntry[]; next: string | null }>> {
    const suffix = before ? `?before=${encodeURIComponent(before)}` : '';
    return apiRequest(this.fetchImpl, `/api/v1/admin/audit${suffix}`);
  }
}
