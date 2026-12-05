import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type Review = {
  sentence: string;
  comicPremise: string;
  concreteDetail: string;
  rating: string;
  guardCriteria: Record<string, readonly number[]>;
};

const review: Review = {
  sentence: 'One star for the Moon: I finished the regolith tasting menu with grit in my teeth, and the chef treated my complaint as praise for his local sourcing.',
  comicPremise: 'The chef mistakes a complaint about inedible local material for praise of its provenance.',
  concreteDetail: 'Regolith is the only local ingredient in a completed tasting menu.',
  rating: 'One star',
  guardCriteria: {
    singleLine: [1, 5], nonblank: [1], printable: [1, 5],
    characterLimit: [1, 5], singleSentence: [1, 5], rating: [3],
    moonDetail: [2], noHedges: [3], noPunStack: [4], noRecycledPhrases: [4], byteEquality: [1],
  },
};

const text = review.sentence;
const characterCount = [...text].length;
/* Assertion map (these checks protect form, not subjective comic quality):
 * singleLine: criteria 1 and 5, one uninterrupted sentence.
 * nonblank: criterion 1, an actual entry rather than empty text.
 * printable: criteria 1 and 5, readable prose without hidden controls.
 * characterLimit: criteria 1 and 5, eligible length and compact delivery.
 * singleSentence: criteria 1 and 5, exactly one final terminal mark.
 * rating: criterion 3, an explicit critic's verdict.
 * moonDetail: criterion 2, concrete lunar vocabulary.
 * noHedges: criterion 3, a confident rather than tentative verdict.
 * noPunStack: criterion 4, no accumulation of space-word markers.
 * noRecycledPhrases: criterion 4, no listed stock moon expressions.
 * byteEquality: criterion 1, the reviewed text is the exact shipped text.
 */
assert(!/[\r\n]/u.test(text), 'singleLine');
assert(text.trim().length > 0, 'nonblank');
assert(!/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(text), 'printable');
assert(characterCount >= 1 && characterCount <= 240, 'characterLimit');
assert((text.match(/[.!?]/gu) ?? []).length === 1 && /[.!?]$/u.test(text) && !/[.!?] /u.test(text), 'singleSentence');
assert(/(one|two|three|four|five)[ -]star|no stars|\d\/5|\bstars?\b/i.test(text), 'rating');
assert(/moon|dust|regolith|gravity|vacuum|384|craters?|earth/i.test(text), 'moonDetail');
assert(!/\b(could|might|maybe|possibly|perhaps)\b/i.test(text), 'noHedges');
assert((text.match(/lunar|astro|space|orbit|cosmic|galaxy|stellar/gi) ?? []).length <= 1, 'noPunStack');
// Criterion 4 rewards one fresh comic idea, not recycled phrases.
assert(!/\b(to the moon|over the moon|moonlight|once in a blue moon|honeymoon|moonwalk)\b/i.test(text), 'noRecycledPhrases');

const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDirectory, { recursive: true });
const outputPath = join(outputDirectory, 'entry.txt');
const bytes = Buffer.from(text, 'utf8');
writeFileSync(outputPath, text, 'utf8');
assert(readFileSync(outputPath).equals(bytes), 'byteEquality');
console.log(`Characters: ${characterCount}`);
console.log(`Bytes: ${bytes.length}`);
console.log(text);
