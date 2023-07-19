// Sorted merit list, sorted locked choices and approved category claims only.
export function allocate(candidates, preferences, matrix, prior, number, policy) {
    const vacancies = matrix.map((r) => ({
        branchId: r.branchId,
        category: r.category,
        remaining: r.seats
    }));
    const stock = new Map(vacancies.map((r) => [r.branchId + '|' + r.category, r]));
    const used = new Set(prior.map((r) => r.candidateId));
    const offers = prior
        .filter((a) => a.decision === 'Accepted')
        .map((a) => ({
            candidateId: a.candidateId,
            branchId: a.branchId,
            seatType: a.seatType,
            choiceNo: a.choiceNo,
            decision: a.decision,
            roundNo: a.roundNo
        }));
    for (const a of offers) {
        const seat = stock.get(a.branchId + '|' + a.seatType);
        if (!seat || --seat.remaining < 0) throw Error('Accepted capacity mismatch');
    }
    const choices = new Map();
    for (const p of preferences) {
        if (!p.locked) continue;
        if (!choices.has(p.candidateId)) choices.set(p.candidateId, []);
        choices.get(p.candidateId).push(p);
    }
    const pool = candidates.filter((c) => !used.has(c.id) && choices.has(c.id));
    const passes = policy === 'open-first' ? ['OPEN', 'reserved'] : ['both'];
    for (const pass of passes) {
        for (const c of pool) {
            if (used.has(c.id)) continue;
            for (const p of choices.get(c.id)) {
                const types = pass === 'both' ? ['OPEN', c.category] : [pass === 'OPEN' ? 'OPEN' : c.category];
                const type = types.find((k) => stock.get(p.branchId + '|' + k)?.remaining > 0);
                if (!type) continue;
                stock.get(p.branchId + '|' + type).remaining--;
                used.add(c.id);
                offers.push({
                    candidateId: c.id,
                    branchId: p.branchId,
                    choiceNo: p.priority,
                    seatType: type,
                    roundNo: number,
                    decision: 'Offered'
                });
                break;
            }
        }
    }
    return { offers, vacancies, considered: pool.length };
}