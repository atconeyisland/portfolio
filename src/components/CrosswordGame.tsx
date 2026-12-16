import { useRef, useState, type KeyboardEvent } from 'react';

const SIZE = 4;
const ANSWER = 'BALLAREALEADLADY';
const CLUES = [
  'Bouncy object used in many sports',
  'A region or surface',
  'Take charge of something',
  'An adult woman',
];

export default function CrosswordGame() {
  const [letters, setLetters] = useState(() => Array<string>(SIZE * SIZE).fill(''));
  const cells = useRef<Array<HTMLInputElement | null>>([]);
  const solved = letters.join('') === ANSWER;

  const updateCell = (index: number, value: string) => {
    const letter = value.slice(-1).toUpperCase().replace(/[^A-Z]/g, '');
    setLetters((current) => current.map((existing, cell) => (cell === index ? letter : existing)));
    if (letter && index < SIZE * SIZE - 1) cells.current[index + 1]?.focus();
  };

  const moveCell = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -SIZE,
      ArrowDown: SIZE,
    };
    if (event.key === 'Backspace' && !letters[index] && index > 0) {
      cells.current[index - 1]?.focus();
      return;
    }
    const move = moves[event.key];
    if (move === undefined) return;
    event.preventDefault();
    const next = index + move;
    if (next >= 0 && next < SIZE * SIZE) cells.current[next]?.focus();
  };

  return (
    <section className="crossword" aria-labelledby="crossword-title">
      <div className="crossword__heading">
        <span className="mono">A SEPARATE PIECE OF PAPER</span>
        <h3 id="crossword-title">Tiny crossword</h3>
      </div>
      <div className="crossword__layout">
        <div className="crossword__grid" role="group" aria-label="Four by four crossword">
          {letters.map((letter, index) => (
            <input
              key={index}
              ref={(element) => { cells.current[index] = element; }}
              aria-label={`Row ${Math.floor(index / SIZE) + 1}, column ${(index % SIZE) + 1}`}
              autoComplete="off"
              maxLength={1}
              value={letter}
              onChange={(event) => updateCell(index, event.target.value)}
              onKeyDown={(event) => moveCell(event, index)}
            />
          ))}
        </div>
        <ol className="crossword__clues">
          {CLUES.map((clue, index) => (
            <li key={clue}>
              <span className="mono">{index + 1}.</span> {clue}
            </li>
          ))}
        </ol>
      </div>
      <div className="crossword__footer">
        <span aria-live="polite">{solved ? 'Solved!' : 'Fill the rows and columns.'}</span>
        <button type="button" onClick={() => setLetters(Array<string>(SIZE * SIZE).fill(''))}>RESET</button>
      </div>
    </section>
  );
}
