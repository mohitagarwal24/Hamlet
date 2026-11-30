import { BALANCE } from './balance';
import { emptyCells, initialBoard } from './board';
import { placementDelta, previewPlacement, scoreBoard } from './score';
import type { Board, Cell, Puzzle } from './types';

export type PlayResult = { score: number; placements: number[] };

type BeamNode = { board: Board; key: string; placements: number[]; score: number };
type Candidate = { parent: BeamNode; cell: number; key: string; score: number };

const CODES: Record<string, string> = {
  cottage: 'C', tree: 'T', field: 'F', mill: 'M', well: 'W', market: 'K', rock: 'R', pond: 'P',
};
const encode = (b: Board): string => b.map((c: Cell) => (c === null ? '.' : CODES[c])).join('');

const comparePlacements = (a: number[], b: number[]): number => {
  for (let i = 0; i < a.length; i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
};

/** Tie-break by placement order without allocating: parent placements first, then the new cell. */
const compareCandidates = (a: Candidate, b: Candidate): number =>
  comparePlacements(a.parent.placements, b.parent.placements) || a.cell - b.cell;

/** Beam search over the full known tile sequence: "the Mayor's town". */
export const solveMayor = (p: Puzzle, beamWidth: number = BALANCE.mayorBeamWidth): PlayResult => {
  const start = initialBoard(p);
  let beam: BeamNode[] = [{ board: start, key: encode(start), placements: [], score: 0 }];
  for (const tile of p.tiles) {
    const code = CODES[tile] ?? '?';
    const next = new Map<string, Candidate>();
    for (const node of beam) {
      for (const cell of emptyCells(node.board)) {
        const key = node.key.slice(0, cell) + code + node.key.slice(cell + 1);
        if (next.has(key)) continue;
        const score = node.score + placementDelta(node.board, cell, tile, p.rule);
        next.set(key, { parent: node, cell, key, score });
      }
    }
    beam = [...next.values()]
      .sort((a, b) => b.score - a.score || compareCandidates(a, b))
      .slice(0, beamWidth)
      .map((c) => {
        const board = c.parent.board.slice();
        board[c.cell] = tile;
        return { board, key: c.key, placements: [...c.parent.placements, c.cell], score: c.score };
      });
  }
  const best = beam[0];
  return best ? { score: best.score, placements: best.placements } : { score: 0, placements: [] };
};

/** A naive player: best immediate gain for each tile, no look-ahead. Ties go to the lowest cell. */
export const greedyPlay = (p: Puzzle): PlayResult => {
  const board = initialBoard(p);
  const placements: number[] = [];
  for (const tile of p.tiles) {
    let bestCell = -1;
    let bestTotal = -Infinity;
    for (const cell of emptyCells(board)) {
      const total = previewPlacement(board, cell, tile, p.rule).total;
      if (total > bestTotal) {
        bestTotal = total;
        bestCell = cell;
      }
    }
    if (bestCell < 0) break;
    board[bestCell] = tile;
    placements.push(bestCell);
  }
  return { score: scoreBoard(board, p.rule).total, placements };
};
