// Saves a snapshot of the contribution graph so it shows even if the live request fails.
import { writeFile } from 'node:fs/promises';
const res = await fetch('https://github-contributions-api.jogruber.de/v4/lohit-dev?y=last');
if (!res.ok) throw new Error('Request failed: ' + res.status);
await writeFile(new URL('../src/data/contributions.json', import.meta.url), JSON.stringify(await res.json()));
console.log('Saved src/data/contributions.json');
