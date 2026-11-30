export const SIZE = 5;
export const CELL_COUNT = SIZE * SIZE;
export const CENTER = Math.floor(CELL_COUNT / 2);

export const rowOf = (cell: number): number => Math.floor(cell / SIZE);
export const colOf = (cell: number): number => cell % SIZE;

const computeNeighbors = (cell: number): number[] => {
  const row = rowOf(cell);
  const col = colOf(cell);
  const result: number[] = [];
  if (row > 0) result.push(cell - SIZE);
  if (col < SIZE - 1) result.push(cell + 1);
  if (row < SIZE - 1) result.push(cell + SIZE);
  if (col > 0) result.push(cell - 1);
  return result;
};

/** Precomputed orthogonal neighbours for every cell (read-only, for hot loops). */
export const NEIGHBORS: readonly (readonly number[])[] = Array.from(
  { length: CELL_COUNT },
  (_, cell) => computeNeighbors(cell)
);

/** Orthogonal neighbours in the order up, right, down, left. */
export const neighbors = (cell: number): number[] => computeNeighbors(cell);
