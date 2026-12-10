// web/src/lib/talents/copy.ts
// Copy shared by the talent and item surfaces.
import { itemNotInDataLine } from '../items/unknown-item-copy';

/** A slot an import names with an item this build's data does not carry; see
 *  simCopy.unknownItem, the same line on the simulator's strip. */
export const unknownItem = itemNotInDataLine;
