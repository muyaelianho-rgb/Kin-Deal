"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { PropertyPhoto } from "@/components/property-photo";
import { isVisitPlace } from "@/lib/format";
import type { Property } from "@/lib/types";

export function VirtualTour({ property }: { property: Property }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const room = property.rooms[index];
  if (!room) return null;

  function goTo(next: number) {
    setDirection(next > index ? 1 : -1);
    setIndex(next);
  }

  return (
    <section className="mt-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gold">Visite virtuelle</p>
          <h2 className="mt-2 font-serif text-4xl">
            {isVisitPlace(property.category) ? "Parcourir les espaces" : "Parcourir les pièces"}
          </h2>
        </div>
        <p className="text-sm text-ink/60">
          {index + 1} / {property.rooms.length}
        </p>
      </div>
      <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-3xl bg-ink">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={room.id}
            custom={direction}
            className="absolute inset-0"
            initial={{ opacity: 0, x: direction * 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -36 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <PropertyPhoto src={room.photo} alt="" sizes="100vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={room.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
          >
            <h3 className="font-serif text-3xl">{room.name}</h3>
            <p className="mt-2 max-w-xl text-ink/75">{room.note}</p>
          </motion.div>
        </AnimatePresence>
        <div className="flex gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-40"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            Pièce précédente
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            className="rounded-full bg-ink px-4 py-2 text-sm text-ivory disabled:opacity-40"
            disabled={index === property.rooms.length - 1}
            onClick={() => goTo(index + 1)}
          >
            Pièce suivante
          </motion.button>
        </div>
      </div>
      <ol className="mt-6 flex flex-wrap gap-2">
        {property.rooms.map((item, roomIndex) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => goTo(roomIndex)}
              className={
                roomIndex === index
                  ? "relative rounded-full px-3 py-1 text-sm"
                  : "rounded-full border border-line px-3 py-1 text-sm text-ink/70"
              }
            >
              {roomIndex === index ? (
                <motion.span
                  layoutId="room-pill"
                  className="absolute inset-0 rounded-full bg-gold/30"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : null}
              <span className="relative">{item.name}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
