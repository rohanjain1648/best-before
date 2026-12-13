// Sends scan events to the browser as they happen: one JSON object per line.
const MAX_PLACES = 40;

const trimItem = (item) => ({ ...item, placeCount: item.places.length, places: item.places.slice(0, MAX_PLACES) });

function trim(event) {
  if (event.type === 'found') return { ...event, item: trimItem(event.item) };
  if (event.type !== 'done') return event;
  const report = { ...event.report };
  for (const list of ['expired', 'soon', 'later', 'mentions']) report[list] = report[list].map(trimItem);
  return { ...event, report };
}

export function eventStream(events) {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await events.next();
      if (done) controller.close();
      else controller.enqueue(encoder.encode(`${JSON.stringify(trim(value))}\n`));
    },
    async cancel() {
      await events.return();
    },
  });
}
