import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

export const sharedGames = sqliteTable(
  'shared_games',
  {
    shareId: text('share_id').primaryKey(),
    boardSize: integer('board_size').notNull(),
    movesJson: text('moves_json').notNull(),
    title: text('title'),
    description: text('description'),
    createdAt: text('created_at').notNull(),
    ownerTokenHash: text('owner_token_hash').notNull(),
  },
  (table) => [index('idx_created_at').on(table.createdAt)]
);

export type SharedGame = typeof sharedGames.$inferSelect;
export type NewSharedGame = typeof sharedGames.$inferInsert;
