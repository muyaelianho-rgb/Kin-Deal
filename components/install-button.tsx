"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function subscribeDisplayMode(onChange: () => void) {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", onChange);
  window.addEventListener("appinstalled", onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("appinstalled", onChange);
  };
}

function displayModeSnapshot() {
  return window.matchMedia("(display-mode: standalone)").matches;
}

export function InstallButton() {
  const installed = useSyncExternalStore(subscribeDisplayMode, displayModeSnapshot, () => false);
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    function onPrompt(event: Event) {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (installed) return null;

  async function install() {
    if (!promptEvent) {
      setHelpOpen(true);
      return;
    }
    await promptEvent.prompt();
    setPromptEvent(null);
  }

  return (
    <>
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={install}
        className="rounded-full bg-ink px-4 py-2 text-sm text-ivory transition hover:bg-ink/90"
      >
        Installer
      </motion.button>
      <AnimatePresence>
        {helpOpen ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md rounded-2xl bg-paper p-6 text-ink shadow-xl"
            >
              <p className="font-serif text-2xl">Installer Kin Deal</p>
              <p className="mt-3 text-sm leading-6 text-ink/80">
                Dans Chrome ou Edge, ouvrez le menu du navigateur puis choisissez « Installer Kin Deal ». Sur iPhone,
                touchez Partager, puis « Sur l’écran d’accueil ». L’application s’ouvre ensuite comme une app, sans
                passer par une boutique.
              </p>
              <button type="button" onClick={() => setHelpOpen(false)} className="mt-5 rounded-full bg-ink px-4 py-2 text-sm text-ivory">
                Compris
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
