import {fetchJson, isShiftCompleted, fetchAllShifts, BASE_URL} from "./utility";

async function fetchWorker(id: number) {
    const json = await fetchJson(`${BASE_URL}/workers/${id}`);
    return json?.data;
}

async function main() {
    const shifts = await fetchAllShifts();

    // Count completed shifts by worker id
    const counts = new Map<number, number>();
    for (const shift of shifts) {
        if (!isShiftCompleted(shift)) continue;

        const wid = shift.workerId;
        if (wid == null) continue;

        const prev = counts.get(wid) ?? 0;
        counts.set(wid, prev + 1);
    }

    // Build sorted array by counts desc
    const entries = Array.from(counts.entries())
        .map(([id, shiftsCount]) => ({ id, shiftsCount }))
        .sort((a, b) => b.shiftsCount - a.shiftsCount);

    //Getting worker name using id and storing the final result
    const result: { name: string; shifts: number }[] = [];
    for (const { id, shiftsCount } of entries) {
        let worker;
        try {
            worker = await fetchWorker(id);
        } catch {
            // skip if we can't fetch worker details
            continue;
        }

        if (worker == null) continue;

        // Worker status: 0 => ACTIVE (per repo schema). Only include active workers.
        if (typeof worker.status === "number" && worker.status !== 0) continue;

        const name = String(worker.name ?? `worker-${id}`);
        result.push({ name, shifts: shiftsCount });

        if (result.length >= 3) break;
    }

    console.log(JSON.stringify(result, null, 2));
}

main().catch((err) => {
    console.error(err instanceof Error ? `${err.message}\n${err.stack}` : String(err));
    process.exit(1);
});