export const SIZE = 5;
export const CELL_COUNT = SIZE * SIZE;
export const CENTER = Math.floor(CELL_COUNT / 2);

export const rowOf = (cell: number): number => Math.floor(cell / SIZE);
export const colOf = (cell: number): number => cell % SIZE;

/** Orthogonal neighbours in the order up, right, down, left. */
export const neighbors = (cell: number): number[] => {
  const row = rowOf(cell);
  const col = colOf(cell);
  const result: number[] = [];
  if (row > 0) result.push(cell - SIZE);
  if (col < SIZE - 1) result.push(cell + 1);
  if (row < SIZE - 1) result.push(cell + SIZE);
  if (col > 0) result.push(cell - 1);
  return result;
};
