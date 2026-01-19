import {fetchJson,isShiftCompleted,fetchAllShifts, BASE_URL} from "./utility";

async function fetchWorkplace(id: number) {
    const json = await fetchJson(`${BASE_URL}/workplaces/${id}`);
    return json?.data;
}

async function main() {
    const shifts = await fetchAllShifts();

    // Count completed shifts by workplace id
    const counts = new Map<number, number>();
    for (const shift of shifts) {
        if (!isShiftCompleted(shift)) continue;

        const wid = shift.workplaceId;

        if (!wid && wid !== 0) continue;

        const prev = counts.get(wid) ?? 0;
        counts.set(wid, prev + 1);
    }

    // Build array sorted by counts desc
    const entries = Array.from(counts.entries())
        .map(([id, shiftsCount]) => ({ id, shiftsCount }))
        .sort((a, b) => b.shiftsCount - a.shiftsCount);

    //Getting workplace name using id and storing the final result
    const result: { name: string; shifts: number }[] = [];
    for (const { id, shiftsCount } of entries) {
        // Fetch workplace details to check active flag & get name
        let wp;
        try {
            wp = await fetchWorkplace(id);
        } catch {
            // If we can't fetch workplace details, skip it
            continue;
        }

        // Consider workplace active unless explicitly marked false
        if (wp == null) continue;
        if (typeof wp.status === "number" && wp.status !== 0) continue;

        const name = String(wp.name ?? `workplace-${id}`);
        result.push({ name, shifts: shiftsCount });

        if (result.length >= 3) break;
    }

    // Pretty-print to match example output formatting
    console.log(JSON.stringify(result, null, 2));
}

main().catch((err) => {
    console.error(err instanceof Error ? `${err.message}\n${err.stack}` : String(err));
    process.exit(1);
});