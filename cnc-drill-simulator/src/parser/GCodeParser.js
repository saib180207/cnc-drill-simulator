export class GCodeParser {
  cleanProgram(text) {
    return text
      .split('\n')
      .map(line => this.cleanLine(line))
      .filter(line => line !== '');
  }

  cleanLine(line) {
    let clean = line.toUpperCase().trim();

    clean = clean.replace(/\(.*?\)/g, '');

    if (clean.startsWith('%')) return '';
    if (clean.startsWith('O')) return '';

    return clean.trim();
  }

  parseLine(line) {
    const instruction = {
      raw: line,
      command: null,
      x: null,
      y: null,
      z: null,
      r: null,
      q: null,
      p: null,
      f: null,
      s: null,
      t: null,
      m: null
    };

    const gMatch = line.match(/\bG\d+/);
    const mMatch = line.match(/\bM\d+/);

    if (gMatch) instruction.command = gMatch[0];

    if (mMatch) {
      instruction.m = mMatch[0];
      instruction.command = mMatch[0];
    }

    instruction.x = this.getValue(line, 'X');
    instruction.y = this.getValue(line, 'Y');
    instruction.z = this.getValue(line, 'Z');
    instruction.r = this.getValue(line, 'R');
    instruction.q = this.getValue(line, 'Q');
    instruction.p = this.getValue(line, 'P');
    instruction.f = this.getValue(line, 'F');
    instruction.s = this.getValue(line, 'S');
    instruction.t = this.getValue(line, 'T');

    return instruction;
  }

  getValue(line, letter) {
    const match = line.match(new RegExp(letter + '(-?\\d+(\\.\\d+)?)'));
    return match ? parseFloat(match[1]) : null;
  }

  parseProgram(text) {
    const lines = this.cleanProgram(text);
    return lines.map(line => this.parseLine(line));
  }
}