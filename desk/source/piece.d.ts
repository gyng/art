/**
 * A piece is something small that lives in a place of a web page: a picture that moves, a chart that one can touch, a sound.
 * One ES module is one piece. It exports `about` and `mount`, and nothing else that a host may use.
 *
 * What each piece promises:
 * - It never blocks the page. The page works without it, before it and after it has failed.
 * - It fetches only its own files. It stores nothing.
 * - It is silent until a person asks for sound.
 * - It stands still when the person's system asks for less motion.
 * - A decorative piece takes neither the focus nor the keyboard and is hidden from screen readers; the page says in words what matters.
 * - A piece that is content can be reached with Tab and used with the keyboard, has a name, and lets the focus go on. It never takes the focus by itself.
 * - When it cannot run, it shows one still picture. When it has not even that, it leaves its place empty.
 */
export interface About {
  /** Also the name of its folder: small letters, digits and hyphens. */
  readonly name: string;
  readonly title: string;
  /** Number, and the start of a checksum: "1.0.0+0123456789ab". */
  readonly version: string;
  /** true: a picture beside the content. false: it is content, for example a chart or a small tool. */
  readonly decorative: boolean;
  /** What `show` knows. The host checks for a name before it uses it: not each piece has the same ones. */
  readonly states: readonly string[];
  /** What a host may set at mount and with `set`, and all that a panel of controls needs. */
  readonly options: Readonly<Record<string, Option>>;
  /** The files that belong to the piece, for `files`. Empty for a piece that is only its module. A script among them is a worker, which the piece starts from its address. */
  readonly files: readonly string[];
}

/** `null` means that the piece decides; `nullable` says that it may be set. */
export type Option = {
  readonly label: string;
  /** Not for a panel: made for the page that holds the piece. */
  readonly host?: true;
  readonly nullable?: true;
} & (
  | { readonly type: 'number'; readonly min: number; readonly max: number; readonly step: number; readonly default: number | null }
  | { readonly type: 'choice'; readonly choices: Readonly<Record<string, string>>; readonly default: string | null }
  | { readonly type: 'switch'; readonly default: boolean }
  /** Has its own shape, which the documentation of the piece gives. */
  | { readonly type: 'other'; readonly default: unknown }
);

export interface MountOptions {
  /** Address of each file in `about.files`. Without it the piece looks beside its module. */
  files?: Record<string, string>;
  /** The state at the start. */
  state?: string | null;
  on?: (event: PieceEvent) => void;
  /** The same object that `set` takes. */
  options?: OptionValues;
}

/** Names and values from `about.options`. An unknown name, or a value of the wrong kind, throws a TypeError. */
export type OptionValues = Record<string, unknown>;

export type PieceEvent =
  /** The first picture is there. `still`: it is the still picture. */
  | { type: 'ready'; still: boolean }
  /** It cannot run now. The still picture stands in; a later `ready` says that it runs again. */
  | { type: 'failed'; message: string }
  /** It stopped (`true`) because it is paused, hidden or out of view, or it runs again (`false`). */
  | { type: 'quiet'; quiet: boolean }
  /** Sound can be heard (`true`) or not. Comes also when a browser starts it later than asked. */
  | { type: 'sound'; on: boolean }
  /** A person changed an option in the piece itself, for example with a click on a lamp. */
  | { type: 'option'; name: string; value: unknown };

export interface Piece {
  /** Settles when the first picture is there, also when it is the still one, and when the piece failed or was destroyed before that. Never rejects. */
  readonly ready: Promise<void>;
  /** Changes only the options that are named. All or nothing: it throws before it changes one. */
  set(options: OptionValues): void;
  /** One state at a time; `null` is the usual one. Works before `ready`. Throws a TypeError for an unknown one. */
  show(state: string | null): void;
  /** Stops all work and all sound. `resume` goes on from there. */
  pause(): void;
  resume(): void;
  /** Takes away its content, listeners, timers, sound and GPU memory. Safe before `ready`, and twice. After it no event comes, and other calls do nothing. */
  destroy(): void;
}

export declare const about: About;
/**
 * Puts the piece into `host` and returns at once. The host gives the size; the piece fills it and follows it.
 * It adds one element of its own and touches nothing else there. Throws only for wrong options.
 */
export declare function mount(host: HTMLElement, options?: MountOptions): Piece;
