import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { koncerti } from "./koncert";
import { lokacije } from "./lokacija";
import { cenaKarte } from "./cenaKarte";
import { mesta } from "./mesto";

export const regionSedenja = pgTable("region_sedenja", {
  regionSedenjaId: serial("region_sedenja_id").primaryKey(),

  naziv: text("naziv").notNull(),

  
  kapacitet: integer("kapacitet").notNull(),



  lokacijaId: integer("lokacija_id")
    .references(() => lokacije.lokacijaId)
    .notNull(),
});

export const regionSedenjaRelations = relations(
  regionSedenja,
  ({ one, many }) => ({
   
    lokacija: one(lokacije, {
      fields: [regionSedenja.lokacijaId],
      references: [lokacije.lokacijaId],
    }),

    ceneKarata: many(cenaKarte),

    mesta: many(mesta),
  })
);