import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { regionSedenja } from "./regionSedenja";
import { rezervisanaMesta } from "./rezervisanoMesto";

export const mesta = pgTable("mesta", {
  mestoId: serial("mesto_id").primaryKey(),

  
  oznaka: text("oznaka").notNull(),

  
  regionSedenjaId: integer("region_sedenja_id")
    .references(() => regionSedenja.regionSedenjaId)
    .notNull(),
});

export const mestaRelations = relations(mesta, ({ one, many }) => ({
  
  region: one(regionSedenja, {
    fields: [mesta.regionSedenjaId],
    references: [regionSedenja.regionSedenjaId],
  }),

  
  rezervacije: many(rezervisanaMesta),
}));