// ── Normalized address & email types ─────────────────────────────────────────

export interface NormalizedEmailAddress {
  name?: string;
  address: string;
}

export interface NormalizedEmail {
  id: string;
  subject: string | null;
  from: NormalizedEmailAddress | null;
  to: NormalizedEmailAddress[];
  cc: NormalizedEmailAddress[];
  receivedAt: string;
  isRead: boolean;
  bodyPreview: string;
  hasAttachments: boolean;
  body?: string;
  bodyMimeType?: "html" | "text";
}

export interface NormalizedFolder {
  id: string;
  name: string;
  unreadCount?: number;
  totalCount?: number;
}

// ── Normalized calendar types ─────────────────────────────────────────────────

export interface NormalizedAttendee {
  email: string;
  name?: string;
  responseStatus?:
    | "accepted"
    | "declined"
    | "tentative"
    | "needsAction"
    | "none";
}

export interface NormalizedEvent {
  id: string;
  subject: string;
  start: string;
  end: string;
  timeZone: string;
  isAllDay: boolean;
  location?: string;
  bodyPreview?: string;
  attendees: NormalizedAttendee[];
  organizerEmail?: string;
  htmlLink?: string;
}

// ── Normalized vault types ────────────────────────────────────────────────────

export interface NormalizedNote {
  id: string;
  name: string;
  content?: string;
  lastModified: string;
  size: number;
  tags?: string[];
}

// ── Input option types ────────────────────────────────────────────────────────

export interface ListEmailsOptions {
  folderId?: string;
  top?: number;
  skip?: number;
  filter?: string;
}

export interface SendEmailOptions {
  to: string[];
  subject: string;
  body: string;
  bodyType?: "html" | "text";
  cc?: string[];
  bcc?: string[];
}

export interface ReplyEmailOptions {
  comment: string;
  replyAll?: boolean;
}

export interface ForwardEmailOptions {
  to: string[];
  comment?: string;
}

export interface ListEventsOptions {
  startDateTime?: string;
  endDateTime?: string;
  top?: number;
}

export interface CreateEventOptions {
  subject: string;
  start: string;
  end: string;
  timeZone?: string;
  body?: string;
  bodyType?: "html" | "text";
  attendees?: string[];
  location?: string;
  isAllDay?: boolean;
}

export interface UpdateEventOptions
  extends Partial<Omit<CreateEventOptions, "subject">> {
  subject?: string;
}

export interface ListNotesOptions {
  folder?: string;
  limit?: number;
  cursor?: string;
}

export interface SearchNotesOptions {
  query: string;
  limit?: number;
}

export interface WriteNoteOptions {
  content: string;
  overwrite?: boolean;
}

// ── Provider interfaces ───────────────────────────────────────────────────────

export interface IMailProvider {
  listEmails(options?: ListEmailsOptions): Promise<NormalizedEmail[]>;
  getEmail(id: string): Promise<NormalizedEmail>;
  sendEmail(options: SendEmailOptions): Promise<void>;
  replyEmail(id: string, options: ReplyEmailOptions): Promise<void>;
  forwardEmail(id: string, options: ForwardEmailOptions): Promise<void>;
  searchEmails(query: string, top?: number): Promise<NormalizedEmail[]>;
  listFolders(): Promise<NormalizedFolder[]>;
  moveEmail(id: string, destinationFolderId: string): Promise<NormalizedEmail>;
  deleteEmail(id: string): Promise<void>;
  markRead(id: string, isRead: boolean): Promise<void>;
}

export interface ICalendarProvider {
  listEvents(options?: ListEventsOptions): Promise<NormalizedEvent[]>;
  getEvent(id: string): Promise<NormalizedEvent>;
  createEvent(options: CreateEventOptions): Promise<NormalizedEvent>;
  updateEvent(id: string, options: UpdateEventOptions): Promise<NormalizedEvent>;
  deleteEvent(id: string): Promise<void>;
}

export interface IVaultProvider {
  listNotes(options?: ListNotesOptions): Promise<NormalizedNote[]>;
  readNote(id: string): Promise<NormalizedNote>;
  writeNote(id: string, options: WriteNoteOptions): Promise<NormalizedNote>;
  deleteNote(id: string): Promise<void>;
  searchNotes(options: SearchNotesOptions): Promise<NormalizedNote[]>;
  moveNote(id: string, newId: string): Promise<NormalizedNote>;
}

export interface AccountProviders {
  mail?: IMailProvider;
  calendar?: ICalendarProvider;
  vault?: IVaultProvider;
}
