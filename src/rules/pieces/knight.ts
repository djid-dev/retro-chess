import { createJumpingRule } from "./movement";

export const knight = createJumpingRule([
  { column: 2, row: 1 },
  { column: 2, row: -1 },
  { column: -2, row: 1 },
  { column: -2, row: -1 },
  { column: 1, row: 2 },
  { column: 1, row: -2 },
  { column: -1, row: 2 },
  { column: -1, row: -2 },
]);
