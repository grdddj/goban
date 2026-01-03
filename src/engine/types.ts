export type Stone = 'black' | 'white' | null;

export interface Position {
  x: number;
  y: number;
}

export type BoardSize = 9 | 13 | 19;

export type MoveType = 'place' | 'pass' | 'resign';

export interface Move {
  type: MoveType;
  position?: Position;
  color: 'black' | 'white';
  timestamp: string;
}

export type GameStatus = 'recording' | 'completed';

export interface Game {
  id: string;
  title?: string;
  description?: string;
  boardSize: BoardSize;
  moves: Move[];
  createdAt: string;
  updatedAt: string;
  status: GameStatus;
}

export interface LocalGame extends Game {
  isShared: boolean;
  shareId?: string;
  ownerToken?: string;
}

export interface SharedGame {
  shareId: string;
  boardSize: BoardSize;
  moves: Move[];
  title?: string;
  description?: string;
  createdAt: string;
}

export interface ShareLink {
  shareId: string;
  url: string;
}

export interface ShareGameResponse {
  shareId: string;
  ownerToken: string;
  url: string;
}

export interface BoardState {
  stones: Stone[][];
  currentPlayer: 'black' | 'white';
  moveNumber: number;
  koPoint: Position | null;
  captures: {
    black: number;
    white: number;
  };
  isComplete: boolean;
}
