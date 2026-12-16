/* assets/verilog-engine.js
   Real in-browser Verilog-2001 subset lexer, parser, elaborator, and
   4-state (0/1/x/z) event-driven simulator with blocking (=) & non-blocking (<=)
   semantics, module instantiation, gate primitives, always @(*), always @(posedge/negedge),
   initial/#delay/for/if/case/casez, $display/$monitor/$time/$finish, and VCD export.
   Zero external dependencies; runs in browser and Node.js. */
(function (root, factory) {
  var mod = factory();
  root.VerilogEngine = mod;
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  // ==================== 1. 4-STATE LOGIC VALUES ====================
  function makeVal(bits) {
    return { bits: bits, width: bits.length };
  }

  function valX(width) {
    return makeVal('x'.repeat(Math.max(1, width || 1)));
  }

  function valZ(width) {
    return makeVal('z'.repeat(Math.max(1, width || 1)));
  }

  function fromInt(n, width) {
    width = Math.max(1, width || 32);
    var v = (n | 0);
    var out = '';
    for (var i = width - 1; i >= 0; i--) {
      if (i < 31) out += ((v >>> i) & 1) ? '1' : '0';
      else out += (n < 0 ? '1' : '0');
    }
    // Handle unsigned > 31 bits cleanly using Math.floor
    if (n >= 0 && width <= 52) {
      var u = Math.floor(n);
      var s = '';
      for (var j = 0; j < width; j++) {
        s = ((u % 2) ? '1' : '0') + s;
        u = Math.floor(u / 2);
      }
      return makeVal(s);
    }
    return makeVal(out);
  }

  function hasXZ(lv) {
    return lv.bits.indexOf('x') !== -1 || lv.bits.indexOf('z') !== -1;
  }

  function toInt(lv) {
    if (!lv || hasXZ(lv)) return null;
    var val = 0;
    for (var i = 0; i < lv.bits.length; i++) {
      val = val * 2 + (lv.bits[i] === '1' ? 1 : 0);
    }
    return val;
  }

  function resize(lv, width) {
    width = Math.max(1, width);
    var b = lv.bits;
    if (b.length === width) return lv;
    if (b.length > width) return makeVal(b.slice(b.length - width));
    var pad = (b[0] === 'x' || b[0] === 'z') ? b[0] : '0';
    return makeVal(pad.repeat(width - b.length) + b);
  }

  function parseLiteral(tok) {
    var s = tok.replace(/[_\s]/g, '').toLowerCase();
    var m = s.match(/^(\d*)'s?([bdho])([0-9a-fxz?]+)$/);
    if (!m) {
      var n = parseInt(s, 10);
      return fromInt(isNaN(n) ? 0 : n, 32);
    }
    var w = m[1] ? parseInt(m[1], 10) : 32;
    var base = m[2];
    var digs = m[3].replace(/\?/g, 'z');
    var bits = '';
    if (base === 'b') {
      bits = digs;
    } else if (base === 'h') {
      for (var i = 0; i < digs.length; i++) {
        var c = digs[i];
        if (c === 'x' || c === 'z') bits += c.repeat(4);
        else bits += parseInt(c, 16).toString(2).padStart(4, '0');
      }
    } else if (base === 'o') {
      for (var j = 0; j < digs.length; j++) {
        var oc = digs[j];
        if (oc === 'x' || oc === 'z') bits += oc.repeat(3);
        else bits += parseInt(oc, 8).toString(2).padStart(3, '0');
      }
    } else if (base === 'd') {
      if (digs === 'x') return valX(w);
      if (digs === 'z') return valZ(w);
      var dn = parseInt(digs, 10);
      return fromInt(isNaN(dn) ? 0 : dn, w);
    }
    return resize(makeVal(bits), w);
  }

  function bitNot(a) { return a === '0' ? '1' : (a === '1' ? '0' : 'x'); }
  function bitAnd(a, b) {
    if (a === '0' || b === '0') return '0';
    if (a === '1' && b === '1') return '1';
    return 'x';
  }
  function bitOr(a, b) {
    if (a === '1' || b === '1') return '1';
    if (a === '0' && b === '0') return '0';
    return 'x';
  }
  function bitXor(a, b) {
    if ((a === '0' || a === '1') && (b === '0' || b === '1')) return a === b ? '0' : '1';
    return 'x';
  }

  function isTruthy(lv) {
    if (lv.bits.indexOf('1') !== -1) return '1';
    if (hasXZ(lv)) return 'x';
    return '0';
  }

  function opBitwise(op, a, b) {
    var w = Math.max(a.width, b.width);
    var ab = resize(a, w).bits;
    var bb = resize(b, w).bits;
    var out = '';
    for (var i = 0; i < w; i++) {
      if (op === '&') out += bitAnd(ab[i], bb[i]);
      else if (op === '|') out += bitOr(ab[i], bb[i]);
      else if (op === '^') out += bitXor(ab[i], bb[i]);
      else if (op === '~^' || op === '^~') out += bitNot(bitXor(ab[i], bb[i]));
    }
    return makeVal(out);
  }

  function opUnary(op, a) {
    var b = a.bits;
    if (op === '~') return makeVal(b.split('').map(bitNot).join(''));
    if (op === '!') return makeVal(bitNot(isTruthy(a)));
    if (op === '-') {
      var n = toInt(a);
      if (n === null) return valX(a.width);
      var mod = Math.pow(2, a.width);
      return fromInt((mod - (n % mod)) % mod, a.width);
    }
    if (op === '+') return a;
    // Reduction operators
    var acc = b[0];
    if (op === '&' || op === '~&') {
      for (var i = 1; i < b.length; i++) acc = bitAnd(acc, b[i]);
      return makeVal(op === '~&' ? bitNot(acc) : acc);
    }
    if (op === '|' || op === '~|') {
      for (var j = 1; j < b.length; j++) acc = bitOr(acc, b[j]);
      return makeVal(op === '~|' ? bitNot(acc) : acc);
    }
    if (op === '^' || op === '~^' || op === '^~') {
      for (var k = 1; k < b.length; k++) acc = bitXor(acc, b[k]);
      return makeVal((op === '~^' || op === '^~') ? bitNot(acc) : acc);
    }
    return a;
  }

  function opBinary(op, a, b, ctxWidth) {
    if (op === '&' || op === '|' || op === '^' || op === '~^' || op === '^~') return opBitwise(op, a, b);
    if (op === '&&') return makeVal(bitAnd(isTruthy(a), isTruthy(b)));
    if (op === '||') return makeVal(bitOr(isTruthy(a), isTruthy(b)));
    if (op === '===' || op === '!==') {
      var w0 = Math.max(a.width, b.width);
      var eq0 = resize(a, w0).bits === resize(b, w0).bits;
      return makeVal((op === '===' ? eq0 : !eq0) ? '1' : '0');
    }
    if (op === '==' || op === '!=') {
      var w1 = Math.max(a.width, b.width);
      var ab1 = resize(a, w1).bits, bb1 = resize(b, w1).bits;
      var anyX = false;
      for (var i = 0; i < w1; i++) {
        if ((ab1[i] === '0' && bb1[i] === '1') || (ab1[i] === '1' && bb1[i] === '0')) {
          return makeVal(op === '==' ? '0' : '1');
        }
        if (ab1[i] === 'x' || ab1[i] === 'z' || bb1[i] === 'x' || bb1[i] === 'z') anyX = true;
      }
      if (anyX) return makeVal('x');
      return makeVal(op === '==' ? '1' : '0');
    }
    var ai = toInt(a), bi = toInt(b);
    if (op === '<' || op === '<=' || op === '>' || op === '>=') {
      if (ai === null || bi === null) return makeVal('x');
      var r = (op === '<') ? (ai < bi) : (op === '<=') ? (ai <= bi) : (op === '>') ? (ai > bi) : (ai >= bi);
      return makeVal(r ? '1' : '0');
    }
    if (op === '<<' || op === '>>') {
      if (bi === null) return valX(a.width);
      if (bi === 0) return a;
      if (bi >= a.width) return makeVal('0'.repeat(a.width));
      if (op === '<<') return makeVal(a.bits.slice(bi) + '0'.repeat(bi));
      return makeVal('0'.repeat(bi) + a.bits.slice(0, a.width - bi));
    }
    var w = Math.max(a.width, b.width, ctxWidth || 0);
    if (ai === null || bi === null) return valX(w);
    var mod = Math.pow(2, w);
    if (op === '+') return fromInt((ai + bi) % mod, w);
    if (op === '-') return fromInt(((ai - bi) % mod + mod) % mod, w);
    if (op === '*') return fromInt((ai * bi) % mod, w);
    if (op === '/') return bi === 0 ? valX(w) : fromInt(Math.floor(ai / bi), w);
    if (op === '%') return bi === 0 ? valX(w) : fromInt(ai % bi, w);
    return valX(w);
  }

  function formatValue(lv, fmt) {
    if (fmt === 'b') return lv.bits;
    if (fmt === 'h' || fmt === 'x') {
      var pad = Math.ceil(lv.width / 4) * 4;
      var b = resize(lv, pad).bits;
      var out = '';
      for (var i = 0; i < pad; i += 4) {
        var nib = b.slice(i, i + 4);
        if (nib.indexOf('x') !== -1) out += 'x';
        else if (nib.indexOf('z') !== -1) out += 'z';
        else out += parseInt(nib, 2).toString(16).toUpperCase();
      }
      return out;
    }
    if (fmt === 'd') {
      var n = toInt(lv);
      return n === null ? 'x' : String(n);
    }
    return lv.bits;
  }

  // ==================== 2. LEXER ====================
  var UNSUPPORTED_KEYWORDS = {
    'real': 'real floating-point variables',
    'realtime': 'realtime variables',
    'fork': 'fork/join parallel blocks',
    'join': 'fork/join parallel blocks',
    'task': 'task declarations',
    'function': 'function declarations',
    'generate': 'generate blocks',
    'genvar': 'generate blocks',
    'specify': 'specify timing blocks',
    'defparam': 'defparam overrides',
    'wait': 'level-sensitive wait() statements',
    'tri': 'tri-state net resolution',
    'supply0': 'supply0/supply1 nets',
    'supply1': 'supply0/supply1 nets'
  };

  function tokenize(src) {
    var tokens = [];
    var i = 0, len = src.length, line = 1;
    var timescale = { unit: '1ns', prec: '1ps' };

    while (i < len) {
      var ch = src[i];
      if (ch === '\n') { line++; i++; continue; }
      if (ch === ' ' || ch === '\t' || ch === '\r') { i++; continue; }

      // Line comment
      if (ch === '/' && src[i + 1] === '/') {
        while (i < len && src[i] !== '\n') i++;
        continue;
      }
      // Block comment
      if (ch === '/' && src[i + 1] === '*') {
        i += 2;
        while (i < len && !(src[i] === '*' && src[i + 1] === '/')) {
          if (src[i] === '\n') line++;
          i++;
        }
        i += 2;
        continue;
      }
      // Compiler directive (`timescale, etc.)
      if (ch === '`') {
        var dirStart = i;
        while (i < len && src[i] !== '\n') i++;
        var dirText = src.slice(dirStart, i).trim();
        var tm = dirText.match(/^`timescale\s+(\S+)\s*\/\s*(\S+)/);
        if (tm) { timescale = { unit: tm[1], prec: tm[2] }; }
        continue;
      }
      // String literal
      if (ch === '"') {
        var str = '', sLine = line;
        i++;
        while (i < len && src[i] !== '"') {
          if (src[i] === '\\' && i + 1 < len) {
            var nx = src[i + 1];
            str += (nx === 'n') ? '\n' : (nx === 't') ? '\t' : nx;
            i += 2;
          } else {
            if (src[i] === '\n') line++;
            str += src[i++];
          }
        }
        if (i >= len) throw new Error('Line ' + sLine + ': Unterminated string literal.');
        i++;
        tokens.push({ type: 'STR', value: str, line: sLine });
        continue;
      }
      // Based number (optional digits, ', optional s/S, base [bBoOdDhH], base-valid digits) or decimal integer
      if ((ch >= '0' && ch <= '9') || (ch === "'" && i + 1 < len && /^[sS]?[bBoOdDhH]/.test(src.slice(i + 1, i + 3)))) {
        var nStart = i;
        while (i < len && /[0-9_]/.test(src[i])) i++;
        if (i < len && src[i] === "'" && i + 1 < len && /^[sS]?[bBoOdDhH]/.test(src.slice(i + 1, i + 3))) {
          i++; // consume '
          if (i < len && (src[i] === 's' || src[i] === 'S')) i++;
          var baseCh = src[i++].toLowerCase();
          while (i < len && (src[i] === ' ' || src[i] === '\t')) i++;
          var digRe = baseCh === 'b' ? /[01xXzZ?_]/ :
                      baseCh === 'o' ? /[0-7xXzZ?_]/ :
                      baseCh === 'd' ? /[0-9xXzZ?_]/ :
                                       /[0-9a-fA-FxXzZ?_]/;
          var dStart = i;
          while (i < len && digRe.test(src[i])) i++;
          if (i === dStart) {
            throw new Error('Line ' + line + ': Invalid number literal "' + src.slice(nStart, i) + '".');
          }
        }
        tokens.push({ type: 'NUM', value: src.slice(nStart, i), line: line });
        continue;
      }
      // System task ($display, $monitor, $time, $finish)
      if (ch === '$') {
        var syStart = i++;
        while (i < len && /[a-zA-Z0-9_]/.test(src[i])) i++;
        tokens.push({ type: 'SYS', value: src.slice(syStart, i), line: line });
        continue;
      }
      // Identifier / Keyword
      if (/[a-zA-Z_]/.test(ch)) {
        var idStart = i++;
        while (i < len && /[a-zA-Z0-9_$]/.test(src[i])) i++;
        var word = src.slice(idStart, i);
        if (UNSUPPORTED_KEYWORDS[word]) {
          throw new Error('Line ' + line + ': This simulator does not support ' + UNSUPPORTED_KEYWORDS[word] + ' (' + word + ') yet; Vivado or ISE will.');
        }
        tokens.push({ type: 'ID', value: word, line: line });
        continue;
      }
      // 3-char operators
      var s3 = src.slice(i, i + 3);
      if (s3 === '===' || s3 === '!==') {
        tokens.push({ type: 'OP', value: s3, line: line }); i += 3; continue;
      }
      // 2-char operators
      var s2 = src.slice(i, i + 2);
      if (['<=', '>=', '==', '!=', '&&', '||', '<<', '>>', '~&', '~|', '~^', '^~'].indexOf(s2) !== -1) {
        tokens.push({ type: 'OP', value: s2, line: line }); i += 2; continue;
      }
      // Single-char punctuation / operators
      tokens.push({ type: 'OP', value: ch, line: line });
      i++;
    }
    tokens.push({ type: 'EOF', value: '', line: line });
    return { tokens: tokens, timescale: timescale };
  }

  // ==================== 3. PARSER ====================
  var GATE_PRIMS = { 'and': 1, 'or': 1, 'not': 1, 'nand': 1, 'nor': 1, 'xor': 1, 'xnor': 1, 'buf': 1 };

  function parseVerilog(src) {
    var lex = tokenize(src);
    var toks = lex.tokens;
    var pos = 0;

    function peek(k) { return toks[pos + (k || 0)] || toks[toks.length - 1]; }
    function next() { return toks[pos++]; }
    function match(val) {
      if (peek().value === val) { pos++; return true; }
      return false;
    }
    function expect(val) {
      var t = peek();
      if (t.value !== val) throw new Error('Line ' + t.line + ': Expected "' + val + '" but found "' + (t.value || 'end of file') + '".');
      return next();
    }
    function expectId() {
      var t = peek();
      if (t.type !== 'ID') throw new Error('Line ' + t.line + ': Expected identifier but found "' + t.value + '".');
      return next().value;
    }

    // Expressions
    function parseExpr() { return parseTernary(); }
    function parseTernary() {
      var c = parseLogOr();
      if (match('?')) {
        var t = parseExpr();
        expect(':');
        var f = parseExpr();
        return { kind: 'ternary', cond: c, t: t, f: f };
      }
      return c;
    }
    function parseBin(ops, sub) {
      var left = sub();
      while (ops.indexOf(peek().value) !== -1) {
        var op = next().value;
        var right = sub();
        left = { kind: 'bin', op: op, left: left, right: right };
      }
      return left;
    }
    function parseLogOr()  { return parseBin(['||'], parseLogAnd); }
    function parseLogAnd() { return parseBin(['&&'], parseBitOr); }
    function parseBitOr()  { return parseBin(['|'], parseBitXor); }
    function parseBitXor() { return parseBin(['^', '~^', '^~'], parseBitAnd); }
    function parseBitAnd() { return parseBin(['&'], parseEq); }
    function parseEq()     { return parseBin(['==', '!=', '===', '!=='], parseRel); }
    function parseRel()    { return parseBin(['<', '<=', '>', '>='], parseShift); }
    function parseShift()  { return parseBin(['<<', '>>'], parseAdd); }
    function parseAdd()    { return parseBin(['+', '-'], parseMul); }
    function parseMul()    { return parseBin(['*', '/', '%'], parseUnary); }

    function parseUnary() {
      var v = peek().value;
      if (['~', '!', '&', '~&', '|', '~|', '^', '~^', '^~', '+', '-'].indexOf(v) !== -1) {
        next();
        return { kind: 'unary', op: v, arg: parseUnary() };
      }
      return parsePrimary();
    }

    function parsePrimary() {
      var t = peek();
      if (t.type === 'NUM') { next(); return { kind: 'num', value: parseLiteral(t.value) }; }
      if (t.type === 'STR') { next(); return { kind: 'str', value: t.value }; }
      if (t.type === 'SYS') { next(); return { kind: 'sys', name: t.value }; }
      if (match('(')) {
        var e = parseExpr();
        expect(')');
        return e;
      }
      if (match('{')) {
        var items = [];
        var first = parseExpr();
        if (match('{')) {
          // Replication: {count{e1, e2}}
          var repItems = [parseExpr()];
          while (match(',')) repItems.push(parseExpr());
          expect('}');
          expect('}');
          return { kind: 'repl', count: first, items: repItems };
        }
        items.push(first);
        while (match(',')) items.push(parseExpr());
        expect('}');
        return { kind: 'concat', items: items };
      }
      if (t.type === 'ID') {
        next();
        var ref = { kind: 'id', name: t.value };
        if (match('[')) {
          var idx1 = parseExpr();
          if (match(':')) {
            var idx2 = parseExpr();
            expect(']');
            return { kind: 'slice', name: t.value, msb: idx1, lsb: idx2 };
          }
          expect(']');
          return { kind: 'index', name: t.value, idx: idx1 };
        }
        return ref;
      }
      throw new Error('Line ' + t.line + ': Unexpected token "' + t.value + '" in expression.');
    }

    function parseRange() {
      if (!match('[')) return null;
      var msb = parseExpr();
      expect(':');
      var lsb = parseExpr();
      expect(']');
      return { msb: msb, lsb: lsb };
    }

    function parseEventControl() {
      expect('@');
      var sens = { star: true, edges: [], signals: [] };
      if (match('*')) {
        sens = { star: true, edges: [], signals: [] };
      } else {
        expect('(');
        if (match('*')) {
          sens = { star: true, edges: [], signals: [] };
        } else {
          sens = { star: false, edges: [], signals: [] };
          while (peek().value !== ')' && peek().type !== 'EOF') {
            if (peek().value === 'posedge' || peek().value === 'negedge') {
              var edge = next().value;
              var sig = expectId();
              sens.edges.push({ edge: edge, sig: sig });
            } else {
              sens.signals.push(expectId());
            }
            if (!match('or')) match(',');
          }
        }
        expect(')');
      }
      return sens;
    }

    function parseStmt() {
      var t = peek();
      if (match(';')) return { kind: 'empty', line: t.line };
      if (t.value === '#') {
        next();
        var d = parsePrimary();
        var sub = parseStmt();
        return { kind: 'delay', delay: d, stmt: sub, line: t.line };
      }
      if (t.value === '@') {
        var evSens = parseEventControl();
        var evSub = parseStmt();
        return { kind: 'event', sens: evSens, stmt: evSub, line: t.line };
      }
      if (match('begin')) {
        if (match(':')) expectId(); // optional named block
        var stmts = [];
        while (peek().value !== 'end' && peek().type !== 'EOF') stmts.push(parseStmt());
        expect('end');
        return { kind: 'block', stmts: stmts };
      }
      if (match('if')) {
        expect('(');
        var cond = parseExpr();
        expect(')');
        var thenS = parseStmt();
        var elseS = match('else') ? parseStmt() : null;
        return { kind: 'if', cond: cond, thenS: thenS, elseS: elseS };
      }
      if (t.value === 'case' || t.value === 'casez' || t.value === 'casex') {
        var cKind = next().value;
        expect('(');
        var expr = parseExpr();
        expect(')');
        var branches = [];
        var defBranch = null;
        while (peek().value !== 'endcase' && peek().type !== 'EOF') {
          if (match('default')) {
            match(':');
            defBranch = parseStmt();
          } else {
            var pats = [parseExpr()];
            while (match(',')) pats.push(parseExpr());
            expect(':');
            var bStmt = parseStmt();
            branches.push({ pats: pats, stmt: bStmt });
          }
        }
        expect('endcase');
        return { kind: 'case', cKind: cKind, expr: expr, branches: branches, def: defBranch };
      }
      if (match('for')) {
        expect('(');
        var init = parseAssignNoSemi();
        expect(';');
        var cond2 = parseExpr();
        expect(';');
        var step = parseAssignNoSemi();
        expect(')');
        var body = parseStmt();
        return { kind: 'for', init: init, cond: cond2, step: step, body: body, line: t.line };
      }
      if (match('repeat')) {
        expect('(');
        var repCnt = parseExpr();
        expect(')');
        var repBody = parseStmt();
        return { kind: 'repeat', count: repCnt, body: repBody, line: t.line };
      }
      if (match('while')) {
        expect('(');
        var whCond = parseExpr();
        expect(')');
        var whBody = parseStmt();
        return { kind: 'while', cond: whCond, body: whBody, line: t.line };
      }
      if (match('forever')) {
        var fvBody = parseStmt();
        return { kind: 'forever', body: fvBody, line: t.line };
      }
      if (t.type === 'SYS') {
        var sysName = next().value;
        var args = [];
        if (match('(')) {
          if (peek().value !== ')') {
            args.push(parseExpr());
            while (match(',')) args.push(parseExpr());
          }
          expect(')');
        }
        expect(';');
        return { kind: 'sys_call', name: sysName, args: args, line: t.line };
      }
      // Assignment (blocking = or non-blocking <=)
      var asgn = parseAssignNoSemi();
      expect(';');
      return asgn;
    }

    function parseAssignNoSemi() {
      var lhs = parsePrimary();
      var opTok = peek();
      var op = opTok.value;
      if (op !== '=' && op !== '<=') {
        throw new Error('Line ' + opTok.line + ': Expected "=" or "<=" in assignment, found "' + op + '".');
      }
      next();
      if (peek().value === '#' || peek().value === '@') {
        throw new Error('Line ' + peek().line + ': Intra-assignment delay or event control is not supported.');
      }
      var rhs = parseExpr();
      return { kind: 'assign', nonBlocking: op === '<=', lhs: lhs, rhs: rhs, line: opTok.line };
    }

    function parseModule() {
      expect('module');
      var name = expectId();
      var mod = {
        name: name,
        ports: [],       // { name, dir, isReg, range }
        decls: [],       // { kind: wire|reg|integer|param, name, range, init }
        assigns: [],     // { lhs, rhs }
        gates: [],       // { prim, instName, out, ins }
        insts: [],       // { modName, instName, named, conns }
        alwaysBlocks: [],// { sens, stmt }
        initialBlocks: []// { stmt }
      };

      // Optional #(...) parameter list
      if (match('#')) {
        expect('(');
        while (peek().value !== ')' && peek().type !== 'EOF') {
          match('parameter');
          var pr = parseRange();
          var pn = expectId();
          expect('=');
          var pv = parseExpr();
          mod.decls.push({ kind: 'param', name: pn, range: pr, init: pv });
          match(',');
        }
        expect(')');
      }

      // Port list
      if (match('(')) {
        var lastDir = null, lastIsReg = false, lastRange = null;
        while (peek().value !== ')' && peek().type !== 'EOF') {
          if (peek().value === 'input' || peek().value === 'output' || peek().value === 'inout') {
            lastDir = next().value;
            lastIsReg = false;
            if (match('reg')) lastIsReg = true;
            else match('wire');
            lastRange = parseRange();
            var pName = expectId();
            mod.ports.push({ name: pName, dir: lastDir, isReg: lastIsReg, range: lastRange });
          } else {
            var pName2 = expectId();
            mod.ports.push({ name: pName2, dir: lastDir, isReg: lastIsReg, range: lastRange });
          }
          match(',');
        }
        expect(')');
      }
      expect(';');

      // Module body
      while (peek().value !== 'endmodule' && peek().type !== 'EOF') {
        var tk = peek();
        if (tk.value === 'input' || tk.value === 'output' || tk.value === 'inout') {
          var dir = next().value;
          var isReg = false;
          if (match('reg')) isReg = true;
          else match('wire');
          var r = parseRange();
          do {
            var nm = expectId();
            var existing = mod.ports.find(function (p) { return p.name === nm; });
            if (existing) { existing.dir = dir; existing.isReg = isReg; existing.range = r; }
            else mod.ports.push({ name: nm, dir: dir, isReg: isReg, range: r });
          } while (match(','));
          expect(';');
        } else if (tk.value === 'wire' || tk.value === 'reg' || tk.value === 'integer') {
          var dk = next().value;
          var dr = parseRange();
          do {
            var dn = expectId();
            var dInit = match('=') ? parseExpr() : null;
            mod.decls.push({ kind: dk, name: dn, range: dr, init: dInit });
          } while (match(','));
          expect(';');
        } else if (tk.value === 'parameter' || tk.value === 'localparam') {
          next();
          var pr2 = parseRange();
          do {
            var pn2 = expectId();
            expect('=');
            var pv2 = parseExpr();
            mod.decls.push({ kind: 'param', name: pn2, range: pr2, init: pv2 });
          } while (match(','));
          expect(';');
        } else if (tk.value === 'assign') {
          next();
          do {
            var lhs = parsePrimary();
            expect('=');
            var rhs = parseExpr();
            mod.assigns.push({ lhs: lhs, rhs: rhs });
          } while (match(','));
          expect(';');
        } else if (GATE_PRIMS[tk.value]) {
          var prim = next().value;
          var gName = (peek().type === 'ID') ? next().value : ('_' + prim + '_' + mod.gates.length);
          expect('(');
          var args = [parseExpr()];
          while (match(',')) args.push(parseExpr());
          expect(')');
          expect(';');
          mod.gates.push({ prim: prim, instName: gName, out: args[0], ins: args.slice(1) });
        } else if (tk.value === 'always') {
          next();
          var sens = null;
          if (peek().value === '@') {
            sens = parseEventControl();
          }
          var aStmt = parseStmt();
          mod.alwaysBlocks.push({ sens: sens, stmt: aStmt, line: tk.line });
        } else if (tk.value === 'initial') {
          next();
          mod.initialBlocks.push({ stmt: parseStmt() });
        } else if (tk.type === 'ID') {
          // Module instantiation (with optional #(...) parameter overrides)
          var subMod = next().value;
          var paramOverrides = [];
          var paramNamed = false;
          if (match('#')) {
            if (match('(')) {
              if (peek().value !== ')') {
                do {
                  if (match('.')) {
                    paramNamed = true;
                    var pKey = expectId();
                    expect('(');
                    var pVal = parseExpr();
                    expect(')');
                    paramOverrides.push({ name: pKey, expr: pVal });
                  } else {
                    paramOverrides.push({ expr: parseExpr() });
                  }
                } while (match(','));
              }
              expect(')');
            } else {
              paramOverrides.push({ expr: parsePrimary() });
            }
          }
          var instName = expectId();
          expect('(');
          var conns = [];
          var isNamed = false;
          if (peek().value !== ')') {
            do {
              if (match('.')) {
                isNamed = true;
                var portN = expectId();
                expect('(');
                var exprN = peek().value === ')' ? null : parseExpr();
                expect(')');
                conns.push({ port: portN, expr: exprN });
              } else {
                conns.push({ expr: parseExpr() });
              }
            } while (match(','));
          }
          expect(')');
          expect(';');
          mod.insts.push({ modName: subMod, instName: instName, named: isNamed, conns: conns, paramNamed: paramNamed, paramOverrides: paramOverrides });
        } else {
          throw new Error('Line ' + tk.line + ': Unsupported or unexpected construct "' + tk.value + '" in module ' + name + '. Vivado or ISE may support this.');
        }
      }
      expect('endmodule');
      return mod;
    }

    var modules = {};
    var moduleOrder = [];
    while (peek().type !== 'EOF') {
      var m = parseModule();
      modules[m.name] = m;
      moduleOrder.push(m.name);
    }
    if (!moduleOrder.length) throw new Error('Line 1: No Verilog module found.');
    return { modules: modules, moduleOrder: moduleOrder, timescale: lex.timescale };
  }

  // ==================== 4. ELABORATOR & EVENT-DRIVEN SIMULATOR ====================
  function simulate(source, opts) {
    opts = opts || {};
    var maxTime = typeof opts.maxTime === 'number' ? opts.maxTime : 10000;
    var parsed = parseVerilog(source);
    var modules = parsed.modules;

    // Pick top module: explicit option, or first 0-port module (testbench), or last module
    var topName = opts.topModule;
    if (!topName) {
      for (var i = 0; i < parsed.moduleOrder.length; i++) {
        var mn = parsed.moduleOrder[i];
        if (modules[mn].ports.length === 0) { topName = mn; break; }
      }
      if (!topName) topName = parsed.moduleOrder[parsed.moduleOrder.length - 1];
    }
    if (!modules[topName]) throw new Error('Top module "' + topName + '" not found.');

    var signals = {};      // fullName -> { name, width, msb, lsb, val, prevVal, kind, dir, isTop }
    var signalOrder = [];
    var combProcs = [];    // { scope, kind: assign|gate|always, node }
    var seqProcs = [];     // { scope, sens, stmt }
    var initProcs = [];    // { scope, stmt }
    var traces = {};       // fullName -> [{ t, bits }]
    var consoleOut = [];
    var monitors = [];
    var finished = false;
    var simTime = 0;

    function resolveConstInt(expr, scope) {
      var v = evalExpr(expr, scope);
      var n = toInt(v);
      return n === null ? 0 : n;
    }

    function addSig(fullName, width, msb, lsb, kind, dir, isTop, initVal) {
      if (signals[fullName]) {
        if (dir) signals[fullName].dir = dir;
        if (width > signals[fullName].width) {
          signals[fullName].width = width;
          signals[fullName].msb = msb;
          signals[fullName].lsb = lsb;
          signals[fullName].val = valX(width);
          signals[fullName].prevVal = valX(width);
        }
        return signals[fullName];
      }
      var v0 = initVal || (kind === 'wire' ? valZ(width) : valX(width));
      signals[fullName] = {
        name: fullName, width: width, msb: msb, lsb: lsb,
        val: v0, prevVal: v0, kind: kind, dir: dir || '', isTop: !!isTop
      };
      signalOrder.push(fullName);
      traces[fullName] = [];
      return signals[fullName];
    }

    function elaborate(modName, prefix, isTop, paramOverridesMap) {
      var mod = modules[modName];
      if (!mod) throw new Error('Unknown module "' + modName + '" instantiated.');
      var scope = { prefix: prefix, params: {} };

      // Params first (applying any instantiation #(...) overrides before computing widths)
      mod.decls.forEach(function (d) {
        if (d.kind === 'param') {
          if (paramOverridesMap && Object.prototype.hasOwnProperty.call(paramOverridesMap, d.name)) {
            scope.params[d.name] = paramOverridesMap[d.name];
          } else {
            scope.params[d.name] = evalExpr(d.init, scope);
          }
        }
      });

      function widthOf(r) {
        if (!r) return { width: 1, msb: 0, lsb: 0 };
        var msb = resolveConstInt(r.msb, scope);
        var lsb = resolveConstInt(r.lsb, scope);
        return { width: Math.abs(msb - lsb) + 1, msb: msb, lsb: lsb };
      }

      mod.ports.forEach(function (p) {
        var w = widthOf(p.range);
        var fn = prefix ? (prefix + '.' + p.name) : p.name;
        addSig(fn, w.width, w.msb, w.lsb, p.isReg ? 'reg' : 'wire', p.dir, isTop);
      });

      mod.decls.forEach(function (d) {
        if (d.kind === 'param') return;
        var w = d.kind === 'integer' ? { width: 32, msb: 31, lsb: 0 } : widthOf(d.range);
        var fn = prefix ? (prefix + '.' + d.name) : d.name;
        if (d.kind === 'wire') {
          addSig(fn, w.width, w.msb, w.lsb, 'wire', '', isTop, null);
          if (d.init) {
            combProcs.push({ scope: scope, kind: 'assign', node: { lhs: { kind: 'id', name: d.name }, rhs: d.init } });
          }
        } else {
          var initV = d.init ? resize(evalExpr(d.init, scope), w.width) : null;
          addSig(fn, w.width, w.msb, w.lsb, 'reg', '', isTop, initV);
        }
      });

      mod.assigns.forEach(function (a) { combProcs.push({ scope: scope, kind: 'assign', node: a }); });
      mod.gates.forEach(function (g) { combProcs.push({ scope: scope, kind: 'gate', node: g }); });
      function hasTimingControl(st) {
        if (!st) return false;
        if (st.kind === 'delay' || st.kind === 'event' || st.kind === 'forever') return true;
        if (st.kind === 'block') return st.stmts.some(hasTimingControl);
        if (st.kind === 'if') return hasTimingControl(st.thenS) || hasTimingControl(st.elseS);
        if (st.kind === 'case') return st.branches.some(function (b) { return hasTimingControl(b.stmt); }) || hasTimingControl(st.def);
        if (st.kind === 'for' || st.kind === 'repeat' || st.kind === 'while') return hasTimingControl(st.body);
        return false;
      }

      mod.alwaysBlocks.forEach(function (ab) {
        var isPureComb = ab.sens !== null && ab.sens.edges.length === 0 && !hasTimingControl(ab.stmt);
        if (isPureComb) {
          combProcs.push({ scope: scope, kind: 'always', node: ab.stmt });
        } else {
          seqProcs.push({ scope: scope, sens: ab.sens, stmt: ab.stmt, line: ab.line });
        }
      });
      mod.initialBlocks.forEach(function (ib) { initProcs.push({ scope: scope, stmt: ib.stmt }); });

      // Sub-module instantiations
      mod.insts.forEach(function (inst) {
        var subPrefix = prefix ? (prefix + '.' + inst.instName) : inst.instName;
        var subMod = modules[inst.modName];
        if (!subMod) throw new Error('Unknown instantiated module "' + inst.modName + '".');
        var ovMap = null;
        if (inst.paramOverrides && inst.paramOverrides.length) {
          ovMap = {};
          var subParams = subMod.decls.filter(function (d) { return d.kind === 'param'; });
          inst.paramOverrides.forEach(function (ov, pidx) {
            var val = evalExpr(ov.expr, scope);
            if (inst.paramNamed) {
              ovMap[ov.name] = val;
            } else if (subParams[pidx]) {
              ovMap[subParams[pidx].name] = val;
            }
          });
        }
        elaborate(inst.modName, subPrefix, false, ovMap);

        inst.conns.forEach(function (c, idx) {
          if (!c.expr) return;
          var port = inst.named
            ? subMod.ports.find(function (p) { return p.name === c.port; })
            : subMod.ports[idx];
          if (!port) throw new Error('Port mismatch on instance "' + inst.instName + '" of "' + inst.modName + '".');
          var subSigName = subPrefix + '.' + port.name;
          if (port.dir === 'input') {
            combProcs.push({ scope: scope, kind: 'port_in', target: subSigName, expr: c.expr });
          } else {
            combProcs.push({ scope: scope, kind: 'port_out', src: subSigName, lhs: c.expr });
          }
        });
      });
    }

    function lookupSig(name, scope) {
      var fn = scope.prefix ? (scope.prefix + '.' + name) : name;
      return signals[fn] || null;
    }

    function evalExpr(expr, scope, ctxWidth) {
      if (!expr) return makeVal('0');
      if (expr.kind === 'num') return expr.value;
      if (expr.kind === 'str') return { str: expr.value, bits: '0', width: 1 };
      if (expr.kind === 'sys') {
        if (expr.name === '$time') return fromInt(simTime, 32);
        return fromInt(0, 32);
      }
      if (expr.kind === 'id') {
        if (scope.params[expr.name]) return scope.params[expr.name];
        var s = lookupSig(expr.name, scope);
        if (!s) throw new Error('Undeclared signal "' + expr.name + '" in scope "' + (scope.prefix || topName) + '".');
        return s.val;
      }
      if (expr.kind === 'index') {
        var s1 = lookupSig(expr.name, scope);
        if (!s1) throw new Error('Undeclared signal "' + expr.name + '".');
        var idx = toInt(evalExpr(expr.idx, scope));
        if (idx === null) return makeVal('x');
        var bitPos = s1.msb >= s1.lsb ? (s1.msb - idx) : (idx - s1.msb);
        if (bitPos < 0 || bitPos >= s1.width) return makeVal('x');
        return makeVal(s1.val.bits[bitPos]);
      }
      if (expr.kind === 'slice') {
        var s2 = lookupSig(expr.name, scope);
        if (!s2) throw new Error('Undeclared signal "' + expr.name + '".');
        var hi = toInt(evalExpr(expr.msb, scope));
        var lo = toInt(evalExpr(expr.lsb, scope));
        if (hi === null || lo === null) return makeVal('x');
        var pHi = s2.msb - hi;
        var pLo = s2.msb - lo;
        if (pHi < 0 || pLo >= s2.width || pHi > pLo) return valX(Math.abs(hi - lo) + 1);
        return makeVal(s2.val.bits.slice(pHi, pLo + 1));
      }
      if (expr.kind === 'concat') {
        return makeVal(expr.items.map(function (it) { return evalExpr(it, scope).bits; }).join(''));
      }
      if (expr.kind === 'repl') {
        var cnt = toInt(evalExpr(expr.count, scope)) || 0;
        var chunk = expr.items.map(function (it) { return evalExpr(it, scope).bits; }).join('');
        return makeVal(chunk.repeat(Math.max(0, cnt)));
      }
      if (expr.kind === 'unary') return opUnary(expr.op, evalExpr(expr.arg, scope));
      if (expr.kind === 'bin') { var cw = (expr.op === '+' || expr.op === '-') ? ctxWidth : 0; return opBinary(expr.op, evalExpr(expr.left, scope, cw), evalExpr(expr.right, scope, cw), cw); }
      if (expr.kind === 'ternary') {
        var c = isTruthy(evalExpr(expr.cond, scope));
        var tv = evalExpr(expr.t, scope);
        var fv = evalExpr(expr.f, scope);
        if (c === '1') return tv;
        if (c === '0') return fv;
        var w = Math.max(tv.width, fv.width);
        var tb = resize(tv, w).bits, fb = resize(fv, w).bits, out = '';
        for (var i = 0; i < w; i++) out += (tb[i] === fb[i]) ? tb[i] : 'x';
        return makeVal(out);
      }
      return makeVal('x');
    }

    function writeLhs(lhs, val, scope, nbaQueue) {
      if (lhs.kind === 'concat') {
        var totalW = 0;
        var targets = lhs.items.map(function (it) {
          var w = lhsWidth(it, scope);
          totalW += w;
          return { item: it, w: w };
        });
        var bits = resize(val, totalW).bits;
        var off = 0;
        targets.forEach(function (t) {
          writeLhs(t.item, makeVal(bits.slice(off, off + t.w)), scope, nbaQueue);
          off += t.w;
        });
        return;
      }
      var s = lookupSig(lhs.name, scope);
      if (!s) throw new Error('Undeclared LHS signal "' + lhs.name + '".');
      var newBits;
      if (lhs.kind === 'id') {
        newBits = resize(val, s.width).bits;
      } else if (lhs.kind === 'index') {
        var idx = toInt(evalExpr(lhs.idx, scope));
        if (idx === null) return;
        var bp = s.msb - idx;
        if (bp < 0 || bp >= s.width) return;
        var arr = s.val.bits.split('');
        arr[bp] = resize(val, 1).bits[0];
        newBits = arr.join('');
      } else if (lhs.kind === 'slice') {
        var hi = toInt(evalExpr(lhs.msb, scope));
        var lo = toInt(evalExpr(lhs.lsb, scope));
        if (hi === null || lo === null) return;
        var pHi = s.msb - hi, pLo = s.msb - lo;
        var sw = pLo - pHi + 1;
        var seg = resize(val, sw).bits;
        newBits = s.val.bits.slice(0, pHi) + seg + s.val.bits.slice(pLo + 1);
      }
      if (nbaQueue) {
        nbaQueue.push({ sig: s, bits: newBits });
      } else {
        s.val = makeVal(newBits);
      }
    }

    function lhsWidth(lhs, scope) {
      if (lhs.kind === 'id') {
        var s = lookupSig(lhs.name, scope);
        return s ? s.width : 1;
      }
      if (lhs.kind === 'index') return 1;
      if (lhs.kind === 'slice') {
        return Math.abs(toInt(evalExpr(lhs.msb, scope)) - toInt(evalExpr(lhs.lsb, scope))) + 1;
      }
      if (lhs.kind === 'concat') {
        return lhs.items.reduce(function (a, b) { return a + lhsWidth(b, scope); }, 0);
      }
      return 1;
    }

    function caseMatch(cKind, aBits, pBits) {
      var w = Math.max(aBits.length, pBits.length);
      var a = resize(makeVal(aBits), w).bits;
      var p = resize(makeVal(pBits), w).bits;
      for (var i = 0; i < w; i++) {
        if (cKind === 'casez' && (p[i] === 'z' || a[i] === 'z')) continue;
        if (cKind === 'casex' && (p[i] === 'z' || p[i] === 'x' || a[i] === 'z' || a[i] === 'x')) continue;
        if (a[i] !== p[i]) return false;
      }
      return true;
    }

    function formatSysArgs(args, scope) {
      if (!args.length) return '';
      var first = evalExpr(args[0], scope);
      if (first.str !== undefined) {
        var ai = 1;
        return first.str.replace(/%0?([bdhxtcs%])/gi, function (m, spec) {
          if (spec === '%') return '%';
          var arg = args[ai++];
          if (!arg) return '';
          var v = evalExpr(arg, scope);
          var sl = spec.toLowerCase();
          if (sl === 's') return v.str !== undefined ? v.str : formatValue(v, 'b');
          if (sl === 't') return String(toInt(v));
          return formatValue(v, sl);
        });
      }
      return args.map(function (a) { return formatValue(evalExpr(a, scope), 'd'); }).join(' ');
    }

    function execStmt(stmt, scope, nbaQueue) {
      if (!stmt || finished) return;
      if (stmt.kind === 'empty') return;
      if (stmt.kind === 'block') {
        for (var i = 0; i < stmt.stmts.length; i++) execStmt(stmt.stmts[i], scope, nbaQueue);
        return;
      }
      if (stmt.kind === 'assign') {
        var v = evalExpr(stmt.rhs, scope, lhsWidth(stmt.lhs, scope));
        writeLhs(stmt.lhs, v, scope, stmt.nonBlocking ? nbaQueue : null);
        return;
      }
      if (stmt.kind === 'if') {
        if (isTruthy(evalExpr(stmt.cond, scope)) === '1') execStmt(stmt.thenS, scope, nbaQueue);
        else if (stmt.elseS) execStmt(stmt.elseS, scope, nbaQueue);
        return;
      }
      if (stmt.kind === 'case') {
        var cv = evalExpr(stmt.expr, scope).bits;
        var matched = false;
        for (var b = 0; b < stmt.branches.length; b++) {
          var br = stmt.branches[b];
          for (var p = 0; p < br.pats.length; p++) {
            var pv = evalExpr(br.pats[p], scope).bits;
            if (caseMatch(stmt.cKind, cv, pv)) {
              execStmt(br.stmt, scope, nbaQueue);
              matched = true;
              break;
            }
          }
          if (matched) break;
        }
        if (!matched && stmt.def) execStmt(stmt.def, scope, nbaQueue);
        return;
      }
      if (stmt.kind === 'for') {
        execStmt(stmt.init, scope, null);
        var guard = 0;
        while (isTruthy(evalExpr(stmt.cond, scope)) === '1' && guard++ < 2048 && !finished) {
          execStmt(stmt.body, scope, nbaQueue);
          execStmt(stmt.step, scope, null);
        }
        return;
      }
      if (stmt.kind === 'sys_call') {
        if (stmt.name === '$display') consoleOut.push(formatSysArgs(stmt.args, scope));
        else if (stmt.name === '$monitor') monitors.push({ args: stmt.args, scope: scope, last: null });
        else if (stmt.name === '$finish') finished = true;
      }
    }

    function evalGate(g, scope) {
      var ins = g.ins.map(function (e) { return evalExpr(e, scope); });
      var w = ins[0].width;
      var outBits = '';
      for (var i = 0; i < w; i++) {
        var r = ins[0].bits[i];
        if (g.prim === 'not') r = bitNot(r);
        else if (g.prim === 'buf') r = r;
        else {
          for (var k = 1; k < ins.length; k++) {
            var b = resize(ins[k], w).bits[i];
            if (g.prim === 'and' || g.prim === 'nand') r = bitAnd(r, b);
            else if (g.prim === 'or' || g.prim === 'nor') r = bitOr(r, b);
            else if (g.prim === 'xor' || g.prim === 'xnor') r = bitXor(r, b);
          }
          if (g.prim === 'nand' || g.prim === 'nor' || g.prim === 'xnor') r = bitNot(r);
        }
        outBits += r;
      }
      writeLhs(g.out, makeVal(outBits), scope, null);
    }

    function settleCombinational() {
      for (var iter = 0; iter < 64; iter++) {
        var snap = {};
        for (var k = 0; k < signalOrder.length; k++) snap[signalOrder[k]] = signals[signalOrder[k]].val.bits;

        for (var i = 0; i < combProcs.length; i++) {
          var p = combProcs[i];
          if (p.kind === 'assign') {
            writeLhs(p.node.lhs, evalExpr(p.node.rhs, p.scope, lhsWidth(p.node.lhs, p.scope)), p.scope, null);
          } else if (p.kind === 'gate') {
            evalGate(p.node, p.scope);
          } else if (p.kind === 'always') {
            execStmt(p.node, p.scope, null);
          } else if (p.kind === 'port_in') {
            signals[p.target].val = resize(evalExpr(p.expr, p.scope), signals[p.target].width);
          } else if (p.kind === 'port_out') {
            writeLhs(p.lhs, signals[p.src].val, p.scope, null);
          }
        }

        var changed = false;
        for (var j = 0; j < signalOrder.length; j++) {
          if (signals[signalOrder[j]].val.bits !== snap[signalOrder[j]]) { changed = true; break; }
        }
        if (!changed) break;
      }
    }

    function snapshotPrev() {
      for (var i = 0; i < signalOrder.length; i++) {
        var s = signals[signalOrder[i]];
        s.prevVal = s.val;
      }
    }

    function recordTrace(t) {
      for (var i = 0; i < signalOrder.length; i++) {
        var fn = signalOrder[i];
        var tr = traces[fn];
        var bits = signals[fn].val.bits;
        if (tr.length && tr[tr.length - 1].t === t) {
          tr[tr.length - 1].bits = bits;
        } else if (!tr.length || tr[tr.length - 1].bits !== bits) {
          tr.push({ t: t, bits: bits });
        }
      }
      monitors.forEach(function (m) {
        var line = formatSysArgs(m.args, m.scope);
        if (line !== m.last) { m.last = line; consoleOut.push(line); }
      });
    }

    // Resumable generator-based process interpreter (supports #delay, @(event), if/case/for/repeat/while/forever)
    var nbaQueue = [];

    function* runStmt(stmt, scope) {
      if (!stmt || finished) return;
      if (stmt.kind === 'empty') return;
      if (stmt.kind === 'block') {
        for (var i = 0; i < stmt.stmts.length; i++) {
          if (finished) return;
          yield* runStmt(stmt.stmts[i], scope);
        }
        return;
      }
      if (stmt.kind === 'delay') {
        var dv = toInt(evalExpr(stmt.delay, scope));
        var dt = (dv === null || dv < 0) ? 0 : dv;
        yield { type: 'delay', dt: dt };
        if (finished) return;
        yield* runStmt(stmt.stmt, scope);
        return;
      }
      if (stmt.kind === 'event') {
        yield { type: 'event', sens: stmt.sens, scope: scope };
        if (finished) return;
        yield* runStmt(stmt.stmt, scope);
        return;
      }
      if (stmt.kind === 'assign') {
        var v = evalExpr(stmt.rhs, scope, lhsWidth(stmt.lhs, scope));
        writeLhs(stmt.lhs, v, scope, stmt.nonBlocking ? nbaQueue : null);
        return;
      }
      if (stmt.kind === 'if') {
        if (isTruthy(evalExpr(stmt.cond, scope)) === '1') {
          yield* runStmt(stmt.thenS, scope);
        } else if (stmt.elseS) {
          yield* runStmt(stmt.elseS, scope);
        }
        return;
      }
      if (stmt.kind === 'case') {
        var cv = evalExpr(stmt.expr, scope).bits;
        var matched = false;
        for (var b = 0; b < stmt.branches.length; b++) {
          var br = stmt.branches[b];
          for (var p = 0; p < br.pats.length; p++) {
            var pv = evalExpr(br.pats[p], scope).bits;
            if (caseMatch(stmt.cKind, cv, pv)) {
              yield* runStmt(br.stmt, scope);
              matched = true;
              break;
            }
          }
          if (matched) break;
        }
        if (!matched && stmt.def) yield* runStmt(stmt.def, scope);
        return;
      }
      if (stmt.kind === 'for') {
        yield* runStmt(stmt.init, scope);
        var fGuard = 0;
        while (!finished && isTruthy(evalExpr(stmt.cond, scope)) === '1') {
          if (++fGuard > 100000) {
            throw new Error('Line ' + (stmt.line || 1) + ': for-loop exceeded iteration limit.');
          }
          yield* runStmt(stmt.body, scope);
          if (finished) return;
          yield* runStmt(stmt.step, scope);
        }
        return;
      }
      if (stmt.kind === 'repeat') {
        var rCnt = toInt(evalExpr(stmt.count, scope));
        if (rCnt === null || rCnt <= 0) return;
        for (var ri = 0; ri < rCnt && !finished; ri++) {
          if (ri >= 100000) {
            throw new Error('Line ' + (stmt.line || 1) + ': repeat-loop exceeded iteration limit.');
          }
          yield* runStmt(stmt.body, scope);
        }
        return;
      }
      if (stmt.kind === 'while') {
        var wGuard = 0;
        var wZeroCount = 0;
        while (!finished && isTruthy(evalExpr(stmt.cond, scope)) === '1') {
          if (++wGuard > 100000) {
            throw new Error('Line ' + (stmt.line || 1) + ': while-loop exceeded iteration limit.');
          }
          var wtBefore = simTime;
          yield* runStmt(stmt.body, scope);
          if (simTime === wtBefore) {
            if (++wZeroCount > 2048) {
              throw new Error('Line ' + (stmt.line || 1) + ': Infinite zero-delay while-loop detected.');
            }
          } else {
            wZeroCount = 0;
          }
        }
        return;
      }
      if (stmt.kind === 'forever') {
        var fvGuard = 0;
        var fvZeroCount = 0;
        while (!finished) {
          if (++fvGuard > 100000) {
            throw new Error('Line ' + (stmt.line || 1) + ': forever-loop exceeded iteration limit.');
          }
          var ftBefore = simTime;
          yield* runStmt(stmt.body, scope);
          if (simTime === ftBefore) {
            if (++fvZeroCount > 256) {
              throw new Error('Line ' + (stmt.line || 1) + ': Infinite zero-delay forever-loop detected.');
            }
          } else {
            fvZeroCount = 0;
          }
        }
        return;
      }
      if (stmt.kind === 'sys_call') {
        if (stmt.name === '$display') consoleOut.push(formatSysArgs(stmt.args, scope));
        else if (stmt.name === '$monitor') monitors.push({ args: stmt.args, scope: scope, last: null });
        else if (stmt.name === '$finish' || stmt.name === '$stop') finished = true;
        else throw new Error('Line ' + (stmt.line || 1) + ': System task "' + stmt.name + '" is not supported.');
        return;
      }
      throw new Error('Line ' + (stmt.line || 1) + ': Statement kind "' + stmt.kind + '" is not supported.');
    }

    function* runAlwaysProcess(ap) {
      var bodyStmt = ap.sens
        ? { kind: 'event', sens: ap.sens, stmt: ap.stmt, line: ap.line }
        : ap.stmt;
      var guard = 0;
      var zeroCount = 0;
      while (!finished) {
        if (++guard > 200000) break;
        var tBefore = simTime;
        yield* runStmt(bodyStmt, ap.scope);
        if (simTime === tBefore && !ap.sens) {
          if (++zeroCount > 256) {
            throw new Error('Line ' + (ap.line || 1) + ': Infinite zero-delay always block detected.');
          }
        } else {
          zeroCount = 0;
        }
      }
    }

    function sensMatchesChanges(sens, scope) {
      if (sens.star) {
        for (var k = 0; k < signalOrder.length; k++) {
          var sk = signals[signalOrder[k]];
          if (sk.val.bits !== sk.prevVal.bits) return true;
        }
        return false;
      }
      for (var e = 0; e < sens.edges.length; e++) {
        var ed = sens.edges[e];
        var sig = lookupSig(ed.sig, scope);
        if (!sig) continue;
        var p0 = sig.prevVal.bits[sig.width - 1];
        var c0 = sig.val.bits[sig.width - 1];
        if (ed.edge === 'posedge' && p0 !== '1' && c0 === '1') return true;
        if (ed.edge === 'negedge' && p0 !== '0' && c0 === '0') return true;
      }
      for (var sIdx = 0; sIdx < sens.signals.length; sIdx++) {
        var lvSig = lookupSig(sens.signals[sIdx], scope);
        if (lvSig && lvSig.val.bits !== lvSig.prevVal.bits) return true;
      }
      return false;
    }

    elaborate(topName, '', true);

    var activeQueue = [];   // processes ready to run in current Active region
    var delayQueue = [];    // { t, seq, proc | custom }
    var eventWaiters = [];  // { proc, sens, scope }
    var nextSeq = 0;

    function enqueueDelay(t, item) {
      item.t = t;
      item.seq = nextSeq++;
      delayQueue.push(item);
    }

    function stepProcess(proc) {
      if (finished || proc.done) return;
      var res = proc.gen.next();
      if (res.done) {
        proc.done = true;
        return;
      }
      var req = res.value;
      if (req.type === 'delay') {
        enqueueDelay(simTime + req.dt, { proc: proc });
      } else if (req.type === 'event') {
        eventWaiters.push({ proc: proc, sens: req.sens, scope: req.scope });
      }
    }

    function wakeEventWaiters() {
      var woke = false;
      var remaining = [];
      for (var i = 0; i < eventWaiters.length; i++) {
        var w = eventWaiters[i];
        if (sensMatchesChanges(w.sens, w.scope)) {
          activeQueue.push(w.proc);
          woke = true;
        } else {
          remaining.push(w);
        }
      }
      eventWaiters = remaining;
      return woke;
    }

    // Initial combinational settle & baseline prevVal snapshot before t=0 processes start
    settleCombinational();
    snapshotPrev();

    // Start procedural always blocks first so edge/event-triggered blocks park on their @() waiters at t=0
    seqProcs.forEach(function (ap) {
      var proc = { gen: runAlwaysProcess(ap), done: false };
      if (ap.sens) {
        stepProcess(proc); // immediately parks on @(event)
      } else {
        enqueueDelay(0, { proc: proc });
      }
    });

    // Optional external stimulus vectors (for combinational truth-table generation)
    if (opts.vectors) {
      opts.vectors.forEach(function (vec) {
        enqueueDelay(vec.t, {
          custom: function () {
            Object.keys(vec.inputs).forEach(function (k) {
              if (signals[k]) signals[k].val = resize(vec.inputs[k], signals[k].width);
            });
          }
        });
      });
    } else {
      initProcs.forEach(function (ip) {
        enqueueDelay(0, { proc: { gen: runStmt(ip.stmt, ip.scope), done: false } });
      });
    }

    var endTime = 0;

    // Ensure t=0 is always traced even if no events are scheduled at t=0
    var hasZero = delayQueue.some(function (ev) { return ev.t === 0; });
    if (!hasZero) {
      recordTrace(0);
    }

    while (delayQueue.length > 0 && !finished) {
      // Find earliest timestamp in delayQueue
      var minT = delayQueue[0].t;
      for (var qi = 1; qi < delayQueue.length; qi++) {
        if (delayQueue[qi].t < minT) minT = delayQueue[qi].t;
      }
      if (minT > maxTime) break;

      simTime = minT;
      endTime = Math.max(endTime, minT);

      // Extract all events scheduled at minT (preserving insertion order via seq)
      var due = [];
      var rest = [];
      for (var qj = 0; qj < delayQueue.length; qj++) {
        if (delayQueue[qj].t === minT) due.push(delayQueue[qj]);
        else rest.push(delayQueue[qj]);
      }
      delayQueue = rest;
      due.sort(function (a, b) { return a.seq - b.seq; });

      for (var di = 0; di < due.length && !finished; di++) {
        var ev = due[di];
        if (ev.custom) ev.custom();
        else activeQueue.push(ev.proc);
      }

      // IEEE 1364 Stratified Event Loop for timestamp minT:
      // Active -> Combinational settle -> Event wakeups -> Inactive (#0) -> NBA -> Combinational settle -> Event wakeups
      for (var delta = 0; delta < 256 && !finished; delta++) {
        while (activeQueue.length > 0 && !finished) {
          stepProcess(activeQueue.shift());
          settleCombinational();
        }
        if (finished) break;

        settleCombinational();
        var wokeActive = wakeEventWaiters();
        snapshotPrev();
        if (wokeActive) continue;

        // Check for #0 (Inactive) processes scheduled at current simTime
        var hasZeroDelay = false;
        for (var zi = 0; zi < delayQueue.length; zi++) {
          if (delayQueue[zi].t === simTime) { hasZeroDelay = true; break; }
        }
        if (hasZeroDelay) {
          var zDue = [], zRest = [];
          for (var zj = 0; zj < delayQueue.length; zj++) {
            if (delayQueue[zj].t === simTime) zDue.push(delayQueue[zj]);
            else zRest.push(delayQueue[zj]);
          }
          delayQueue = zRest;
          zDue.sort(function (a, b) { return a.seq - b.seq; });
          for (var zk = 0; zk < zDue.length; zk++) {
            if (zDue[zk].custom) zDue[zk].custom();
            else activeQueue.push(zDue[zk].proc);
          }
          continue;
        }

        // NBA region
        if (nbaQueue.length > 0) {
          var nbaBatch = nbaQueue;
          nbaQueue = [];
          for (var nb = 0; nb < nbaBatch.length; nb++) {
            nbaBatch[nb].sig.val = makeVal(nbaBatch[nb].bits);
          }
          settleCombinational();
          var wokeNba = wakeEventWaiters();
          snapshotPrev();
          if (wokeNba) continue;
        }

        break;
      }

      recordTrace(minT);
      snapshotPrev();
    }

    return {
      topModule: topName,
      timescale: parsed.timescale,
      endTime: endTime,
      signals: signals,
      signalOrder: signalOrder,
      traces: traces,
      consoleOut: consoleOut,
      modules: modules
    };
  }

  // Generate valid IEEE 1364 VCD file from simulation result
  function generateVCD(sim) {
    var lines = [
      '$version Mr. Quant Verilog-2001 Simulator $end',
      '$timescale ' + (sim.timescale ? sim.timescale.unit : '1ns') + ' $end',
      '$scope module ' + sim.topModule + ' $end'
    ];
    var idMap = {};
    var code = 33; // ASCII '!'
    var topSigs = sim.signalOrder.filter(function (n) { return sim.signals[n].isTop; });
    topSigs.forEach(function (n) {
      var s = sim.signals[n];
      var sym = String.fromCharCode(code++);
      if (code > 126) sym = '!' + String.fromCharCode(33 + (code - 127));
      idMap[n] = sym;
      lines.push('$var ' + (s.kind === 'reg' ? 'reg' : 'wire') + ' ' + s.width + ' ' + sym + ' ' + n + ' $end');
    });
    lines.push('$upscope $end');
    lines.push('$enddefinitions $end');

    // Collect all unique timestamps
    var timeSet = {};
    topSigs.forEach(function (n) {
      (sim.traces[n] || []).forEach(function (pt) { timeSet[pt.t] = true; });
    });
    var times = Object.keys(timeSet).map(Number).sort(function (a, b) { return a - b; });
    times.forEach(function (t) {
      lines.push('#' + t);
      topSigs.forEach(function (n) {
        var pt = (sim.traces[n] || []).find(function (p) { return p.t === t; });
        if (!pt) return;
        var s = sim.signals[n];
        if (s.width === 1) lines.push(pt.bits + idMap[n]);
        else lines.push('b' + pt.bits + ' ' + idMap[n]);
      });
    });
    return lines.join('\n') + '\n';
  }

  return {
    makeVal: makeVal,
    fromInt: fromInt,
    toInt: toInt,
    resize: resize,
    parseLiteral: parseLiteral,
    formatValue: formatValue,
    parseVerilog: parseVerilog,
    simulate: simulate,
    generateVCD: generateVCD
  };
}));
