export const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

export async function fetchJson(url: string) {
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`Failed request ${res.status} ${res.statusText} -> ${url}`);
    }
    return res.json();
}

export function isShiftCompleted(shift: any): boolean {
    if (shift == null) return false;

    if(!shift.workerId){
        return false;
    }

    if (shift.cancelledAt != null) return false;

    // timestamps that indicate the shift finished
    const end = shift.endAt;
    if (end) {
        const endDate = new Date(end);
        if (!isNaN(endDate.valueOf()) && endDate.getTime() <= Date.now()) {
            // require that a worker was actually assigned for it to be "completed"
            if (shift.workerId != null) return true;
        }
    }

    return false;
}

export async function fetchAllShifts(): Promise<any[]> {
    const shifts: any[] = [];
    let url: string | null = `${BASE_URL}/shifts`;

    while (url) {
        const json = await fetchJson(url);
        if (!json || !Array.isArray(json.data)) {
            throw new Error(`Unexpected /shifts response shape from ${url}`);
        }
        shifts.push(...json.data);

        url = json.links?.next ?? null;
    }

    return shifts;
}