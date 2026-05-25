export const addMinutesToTime = (time: string, minutes: number): string => {
    const [h, m] = time.split(':').map(Number);
    const total  = h * 60 + m + minutes;
    const endH   = Math.floor(total / 60).toString().padStart(2, '0');
    const endM   = (total % 60).toString().padStart(2, '0');
    return `${endH}:${endM}`;
};