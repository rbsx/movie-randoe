// islands/Randomizer.tsx
// Fresh island component: Movie randomizer with seed + shareable state
import { h } from "preact";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { Icon } from "../components/Icon.tsx";
import { generateRandomName } from "../utils/names.ts";

// ========== LocalStorage keys ==========
const LS = {
  list: "mr_movies_v1",
  watched: "mr_watched_v1",
  idx: "mr_idx_v1",
} as const;

// ========== Types ==========
export type Mode = "editor" | "random";
interface Props {
  mode: Mode;
  /** Optional: base64url-encoded full state from `encodeState` */
  initialStateParam?: string;
}

// ========== PRNG + shuffle (deterministic) ==========
function xmur3(str: string) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}
function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function prngFromSeed(seedStr: string) {
  const seedMaker = xmur3(String(seedStr));
  return mulberry32(seedMaker());
}
function makeDeck(arr: string[], seedStr: string) {
  const a = arr.slice();
  const rnd = prngFromSeed(seedStr);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ========== Parsing & misc utils ==========
function normalizeTitle(s: string) {
  return s.replace(/\s+/g, " ").trim();
}
function parseList(text: string): string[] {
  // Accept newlines, commas, semicolons, pipes, and bullet dots
  const normalized = text.replace(/[;]+/g, ",");
  const parts = normalized
    .split(/[\n,|•●,]+/g)
    .map(normalizeTitle)
    .filter(Boolean);
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const p of parts) {
    const key = p.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(p);
    }
  }
  return unique;
}

// ========== Component ==========
export default function Randomizer(props: Props) {
  // ---------- state ----------
  const [movies, setMovies] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LS.list) ?? "null") ?? [];
    } catch {
      return [];
    }
  });
  const [watched, setWatched] = useState<Set<string>>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(LS.watched) ?? "null");
      return new Set<string>(raw ?? []);
    } catch {
      return new Set();
    }
  });
  const [idx, setIdx] = useState<number>(() =>
    Number(localStorage.getItem(LS.idx) ?? 0),
  );
  const [current, setCurrent] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [collectionName, setCollectionName] = useState("");
  const [rawMoviesText, setRawMoviesText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // initial import from URL state/seed (only once)
  const importedOnce = useRef(false);
  useEffect(() => {
    if (importedOnce.current) return;
    importedOnce.current = true;

    // Listen for collection updates from other components
    const handleCollectionUpdate = (e: CustomEvent) => {
      const { movies, watched, name } = e.detail;
      setMovies(movies);
      setWatched(new Set(watched));
      setCollectionName(name);
      setIdx(0);
      setCurrent(null);
    };
    window.addEventListener(
      "collection-updated",
      handleCollectionUpdate as EventListener,
    );

    const urlParams = new URLSearchParams(window.location.search);
    const collection = urlParams.get("collection");

    if (collection) {
      setIsLoading(true);
      fetch(`/api/collections?name=${collection}`)
        .then((res) => {
          if (!res.ok) {
            return res.json().then((err) => {
              throw new Error(err.error || "Collection not found.");
            });
          }
          return res.json();
        })
        .then((data) => {
          setMovies(data.movies);
          setCollectionName(data.name);
          setWatched(new Set(data.watched || []));
          setIdx(0);
          setStatusMessage({
            type: "success",
            text: `Loaded collection: ${data.name}`,
          });
        })
        .catch((err) => {
          console.error(err);
          setStatusMessage({
            type: "error",
            text: err.message || "Could not load collection.",
          });
        })
        .finally(() => setIsLoading(false));
      return; // Stop further processing
    }

    return () => {
      window.removeEventListener(
        "collection-updated",
        handleCollectionUpdate as EventListener,
      );
    };
  }, []);

  useEffect(() => {
    // Syncs the text area with the movies state. This is useful when a
    // collection is loaded and the `movies` state is updated externally.
    setRawMoviesText(movies.join("\n"));
  }, [movies]);

  // persist to localStorage
  useEffect(() => {
    localStorage.setItem(LS.list, JSON.stringify(movies));
  }, [movies]);
  useEffect(() => {
    localStorage.setItem(LS.watched, JSON.stringify(Array.from(watched)));
  }, [watched]);

  // --- Sync watched state with the server ---
  const isInitialMount = useRef(true);
  useEffect(() => {
    // Prevent running on the initial render when state is first set
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Only update the server if a collection has been loaded or saved
    if (collectionName.trim()) {
      // Use a timeout to debounce the requests, preventing a request on every click
      const timer = setTimeout(() => {
        fetch("/api/collections", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: collectionName,
            watched: Array.from(watched),
          }),
        }).then(async (res) => {
          if (!res.ok) {
            const data = await res.json();
            console.error("Failed to sync watched state:", data.error);
            // Optionally show an error to the user
            setStatusMessage({
              type: "error",
              text: "Failed to save progress to the server.",
            });
          } else {
            console.log("Progress saved to server.");
          }
        });
      }, 1000); // Debounce for 1 second

      // Cleanup timer on unmount or if `watched` changes again before timeout
      return () => clearTimeout(timer);
    }
  }, [watched, collectionName]);

  useEffect(() => {
    localStorage.setItem(LS.idx, String(idx));
  }, [idx]);

  // derived
  const deck = useMemo(() => makeDeck(movies), [movies]);
  const hasUnwatched = useMemo(
    () => movies.some((t) => !watched.has(t)),
    [movies, watched],
  );

  function syncIdx() {
    let j = idx;
    while (j < deck.length && watched.has(deck[j])) j++;
    if (j !== idx) setIdx(j);
    return j;
  }

  // ---------- editor mode ----------
  if (props.mode === "editor") {
    const total = movies.length;
    const left = movies.filter((t) => !watched.has(t)).length;
    const seen = watched.size;

    async function handleSaveCollection() {
      // Parse the raw text from the textarea
      const parsedMovies = parseList(rawMoviesText);
      // Filter out watched movies that are no longer in the list
      const newWatched = new Set(
        Array.from(watched).filter((x) => parsedMovies.includes(x)),
      );
      setMovies(parsedMovies);
      setWatched(newWatched);

      let nameToSave = collectionName.trim();
      if (!nameToSave) {
        nameToSave = generateRandomName();
        setCollectionName(nameToSave);
      }

      if (parsedMovies.length === 0) {
        setStatusMessage({
          type: "error",
          text: "Add at least one movie to save the collection.",
        });
        return;
      }

      setIsLoading(true);
      setStatusMessage(null);

      try {
        const res = await fetch("/api/collections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nameToSave,
            movies: parsedMovies,
            watched: Array.from(newWatched),
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to save collection.");
        }

        // Update URL to be shareable
        const newUrl = `${window.location.pathname}?collection=${encodeURIComponent(
          data.name,
        )}`;
        window.history.pushState({}, "", newUrl);

        setStatusMessage({
          type: "success",
          text: `Collection saved! Share this URL.`,
        });

        // Dispatch event so other components can update
        window.dispatchEvent(
          new CustomEvent("collection-updated", {
            detail: {
              name: data.name,
              movies: data.movies,
              watched: data.watched,
            },
          }),
        );
      } catch (err) {
        setStatusMessage({ type: "error", text: err.message });
      } finally {
        setIsLoading(false);
      }
    }

    return (
      <>
        <div class="mb-4">
          <label
            for="collectionName"
            class="block text-sm font-medium text-gray-700 mb-1"
          >
            Collection Name
          </label>
          <input
            type="text"
            id="collectionName"
            class="w-full p-3 bg-white border border-app-border rounded focus:border-app-accent outline-none text-base"
            placeholder="e.g., My Favorite Sci-Fi"
            value={collectionName}
            onInput={(e) => setCollectionName(e.currentTarget.value)}
            disabled={isLoading}
          />
        </div>

        <textarea
          id="moviesInput"
          spellcheck={false}
          class="w-full p-4 bg-white border border-app-border rounded focus:border-app-accent outline-none resize-y min-h-[200px] text-base font-mono leading-relaxed"
          placeholder="Enter movie titles, one per line..."
          value={rawMoviesText}
          onInput={(e) => setRawMoviesText(e.currentTarget.value)}
          disabled={isLoading}
        />

        <div class="flex gap-3 flex-wrap items-center mt-6">
          <button
            class="btn-base btn-primary"
            onClick={handleSaveCollection}
            disabled={isLoading}
          >
            <Icon name="save" size="sm" />
            {isLoading ? "Saving..." : "Save & Share Collection"}
          </button>
        </div>

        <div class="mt-4">
          {statusMessage && (
            <div
              class={`p-3 rounded text-sm ${
                statusMessage.type === "success"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {statusMessage.text}
            </div>
          )}
        </div>

        <div class="mt-6 p-4 bg-gray-50 border-l-4 border-app-accent">
          <div class="flex flex-wrap gap-6">
            <div class="text-sm">
              <span class="text-app-muted">Total:</span>{" "}
              <span class="font-semibold text-gray-900">{total}</span>
            </div>
            <div class="text-sm">
              <span class="text-app-muted">Unwatched:</span>{" "}
              <span class="font-semibold text-app-success">{left}</span>
            </div>
            <div class="text-sm">
              <span class="text-app-muted">Watched:</span>{" "}
              <span class="font-semibold text-app-muted">{seen}</span>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ---------- random mode ----------
  const j = syncIdx();

  function draw() {
    const pos = syncIdx();
    if (pos >= deck.length) {
      setCurrent(null);
      return;
    }
    setCurrent(deck[pos]);
    setIdx(pos + 1);
  }
  function markAsWatched() {
    if (!current) return;
    const w = new Set(watched);
    w.add(current);
    setWatched(w);
    setCurrent(null);
  }
  function makeShareUrl() {
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set("collection", collectionName);
    return url.toString();
  }

  // keyboard: R
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        (e.target as any)?.isContentEditable
      ) {
        return;
      }
      if ((e.key || "").toLowerCase() === "r") {
        e.preventDefault();
        draw();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [deck, j]);

  return (
    <>
      <div class="space-y-4 mb-8">
        <button
          class="btn-base btn-secondary text-sm w-full"
          onClick={async () => {
            const link = makeShareUrl();
            try {
              await navigator.clipboard.writeText(link);
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            } catch {
              alert(link);
            }
          }}
          disabled={!collectionName.trim()}
        >
          <Icon name="link" size="sm" />
          {copied ? "Link Copied" : "Copy Shareable Link"}
        </button>
      </div>

      <div class="text-center p-8 bg-gray-50 border border-app-border-light rounded mb-8">
        <h3 class="text-2xl font-normal text-gray-900 mb-3 leading-tight">
          {hasUnwatched
            ? (current ?? "Ready to select a film")
            : "Collection complete — all films watched"}
        </h3>
        <p class="text-app-muted text-sm">
          {hasUnwatched
            ? "Use the draw button below or press R on your keyboard"
            : "Reset your progress or add new films to continue"}
        </p>
      </div>

      <div class="flex flex-wrap gap-3 mb-8">
        <button
          class="btn-base btn-primary flex-grow"
          onClick={draw}
          disabled={!hasUnwatched}
        >
          <Icon name="dice" size="sm" />
          Draw Film
        </button>
        <button
          class="btn-base btn-success flex-grow"
          onClick={markAsWatched}
          disabled={!current}
        >
          <Icon name="check" size="sm" />
          Mark Watched
        </button>

        <button
          class="btn-base btn-danger w-full sm:w-auto"
          onClick={() => {
            if (watched.size === 0) return;
            if (
              confirm(
                "Reset all progress? This will mark all films as unwatched and restart the selection process.",
              )
            ) {
              setWatched(new Set());
              setIdx(0);
              setCurrent(null);
            }
          }}
        >
          <Icon name="refresh" size="sm" />
          Reset
        </button>
      </div>

      <div class="space-y-6">
        <details
          open
          class="bg-white border border-app-border rounded shadow-minimal overflow-hidden"
        >
          <summary class="cursor-pointer list-none p-4 select-none flex justify-between items-center bg-gray-50 border-b border-app-border-light hover:bg-gray-100 transition-colors">
            <h4 class="font-medium text-gray-900">Unwatched Films</h4>
            <span class="text-app-muted text-sm font-mono" id="leftCount">
              {movies.filter((t) => !watched.has(t)).length}
            </span>
          </summary>
          <div class="p-4 max-h-72 overflow-y-auto">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {movies
                .filter((t) => !watched.has(t))
                .map((title) => (
                  <div class="flex items-center justify-between p-3 bg-gray-50 border border-app-border-light rounded group hover:bg-gray-100 transition-colors">
                    <span class="text-sm text-gray-900 flex-1 mr-3 leading-relaxed">
                      {title}
                    </span>
                    <button
                      class="opacity-60 group-hover:opacity-100 p-1 hover:bg-app-success hover:text-white rounded transition-all"
                      title="Mark as watched"
                      onClick={() => {
                        const w = new Set(watched);
                        w.add(title);
                        setWatched(w);
                        if (current === title) setCurrent(null);
                      }}
                    >
                      <Icon name="check" size="sm" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </details>

        <details class="bg-white border border-app-border rounded shadow-minimal overflow-hidden">
          <summary class="cursor-pointer list-none p-4 select-none flex justify-between items-center bg-gray-50 border-b border-app-border-light hover:bg-gray-100 transition-colors">
            <h4 class="font-medium text-gray-900">Watched Films</h4>
            <span class="text-app-muted text-sm font-mono" id="seenCount">
              {watched.size}
            </span>
          </summary>
          <div class="p-4 max-h-72 overflow-y-auto">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Array.from(watched).map((title) => (
                <div class="flex items-center justify-between p-3 bg-gray-50 border border-app-border-light rounded group hover:bg-gray-100 transition-colors">
                  <span class="text-sm text-app-muted flex-1 mr-3 leading-relaxed line-through">
                    {title}
                  </span>
                  <button
                    class="opacity-60 group-hover:opacity-100 p-1 hover:bg-app-accent hover:text-white rounded transition-all"
                    title="Mark as unwatched"
                    onClick={() => {
                      const w = new Set(watched);
                      w.delete(title);
                      setWatched(w);
                    }}
                  >
                    <Icon name="undo" size="sm" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </details>
      </div>
    </>
  );
}
