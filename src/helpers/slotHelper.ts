import { IMachine } from '../modules/machine/machine.types';

// ========================
// COMBINATION FINDER
// ========================

export const findCombination = (
    totalKg:  number,
    machines: IMachine[]
): IMachine[] | null => {

    const sorted = [...machines].sort((a, b) => b.capacity_kg - a.capacity_kg);

    let bestResult: IMachine[] | null = null;

    const backtrack = (
        remaining:  number,
        startIndex: number,
        current:    IMachine[]
    ): void => {
        if (remaining === 0) {
            if (!bestResult || current.length < bestResult.length) {
                bestResult = [...current];
            }
            return;
        }

        for (let i = startIndex; i < sorted.length; i++) {
            const machine = sorted[i];

            if (bestResult && current.length + 1 >= bestResult.length) return;

            if (machine.capacity_kg <= remaining) {
                current.push(machine);
                backtrack(remaining - machine.capacity_kg, i + 1, current);
                current.pop();
            }
        }
    };

    backtrack(totalKg, 0, []);

    return bestResult;
};