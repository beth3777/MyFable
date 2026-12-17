// One place that lists the statuses, so the form and the list always agree.
// "value" is what gets saved in the database, "label" is what people read.
export const STATUSES = [
    { value: "TBR", label: "TBR" },
    { value: "reading", label: "Reading" },
    { value: "finished", label: "Finished" }
];

export function statusLabel(value) {
    const match = STATUSES.find((status) => status.value === value);
    return match ? match.label : value;
}