// client/src/engines/chess.js — Full Legal 8x8 Chess (Castling, En Passant, Promotion, Check/Mate/Stalemate)

const INITIAL_ROWS = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
];

export function pieceOwner(p) {
  if (!p) return null;
  return p === p.toUpperCase() ? 0 : 1;
}

const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

export function cloneBoard(board) {
  return board.map((row) => [...row]);
}

export function findKing(board, player) {
  const target = player === 0 ? 'K' : 'k';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === target) return [r, c];
    }
  }
  return null;
}

export function isSquareAttacked(board, row, col, byPlayer) {
  const pawnDir = byPlayer === 0 ? 1 : -1; // Pawns move -1 (White) or +1 (Black), so attacker sits at row + pawnDir
  const enemyPawn = byPlayer === 0 ? 'P' : 'p';
  for (const dc of [-1, 1]) {
    const pr = row + pawnDir;
    const pc = col + dc;
    if (inBounds(pr, pc) && board[pr][pc] === enemyPawn) return true;
  }

  const enemyKnight = byPlayer === 0 ? 'N' : 'n';
  for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
    const nr = row + dr;
    const nc = col + dc;
    if (inBounds(nr, nc) && board[nr][nc] === enemyKnight) return true;
  }

  const enemyKing = byPlayer === 0 ? 'K' : 'k';
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const kr = row + dr;
      const kc = col + dc;
      if (inBounds(kr, kc) && board[kr][kc] === enemyKing) return true;
    }
  }

  const enemyRook = byPlayer === 0 ? 'R' : 'r';
  const enemyQueen = byPlayer === 0 ? 'Q' : 'q';
  for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p === enemyRook || p === enemyQueen) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  const enemyBishop = byPlayer === 0 ? 'B' : 'b';
  for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p === enemyBishop || p === enemyQueen) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return false;
}

export function isInCheck(board, player) {
  const k = findKing(board, player);
  if (!k) return false;
  return isSquareAttacked(board, k[0], k[1], 1 - player);
}

export function applyBoardMove(board, castling, epTarget, move) {
  const nb = cloneBoard(board);
  const nc = { ...castling };
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  const piece = nb[fr][fc];
  const owner = pieceOwner(piece);
  const type = piece.toLowerCase();
  let captured = nb[tr][tc];
  let nextEp = null;

  // En passant capture
  if (type === 'p' && epTarget && tr === epTarget[0] && tc === epTarget[1] && !captured) {
    captured = nb[fr][tc];
    nb[fr][tc] = null;
  }

  nb[tr][tc] = piece;
  nb[fr][fc] = null;

  // Pawn double step -> en passant square
  if (type === 'p' && Math.abs(tr - fr) === 2) {
    nextEp = [(fr + tr) / 2, fc];
  }

  // Pawn promotion
  if (type === 'p' && (tr === 0 || tr === 7)) {
    const promo = (move.promotion || 'q').toLowerCase();
    const validPromo = ['q', 'r', 'b', 'n'].includes(promo) ? promo : 'q';
    nb[tr][tc] = owner === 0 ? validPromo.toUpperCase() : validPromo;
  }

  // Castling rook move
  if (type === 'k' && Math.abs(tc - fc) === 2) {
    if (tc === 6) {
      nb[fr][5] = nb[fr][7];
      nb[fr][7] = null;
    } else if (tc === 2) {
      nb[fr][3] = nb[fr][0];
      nb[fr][0] = null;
    }
  }

  // Update castling rights
  if (piece === 'K') { nc.wK = false; nc.wQ = false; }
  if (piece === 'k') { nc.bK = false; nc.bQ = false; }
  if ((fr === 7 && fc === 0) || (tr === 7 && tc === 0)) nc.wQ = false;
  if ((fr === 7 && fc === 7) || (tr === 7 && tc === 7)) nc.wK = false;
  if ((fr === 0 && fc === 0) || (tr === 0 && tc === 0)) nc.bQ = false;
  if ((fr === 0 && fc === 7) || (tr === 0 && tc === 7)) nc.bK = false;

  return { board: nb, castling: nc, epTarget: nextEp, captured, isPawnMove: type === 'p' };
}

function getPseudoMoves(board, castling, epTarget, player) {
  const moves = [];
  const dir = player === 0 ? -1 : 1;
  const startRow = player === 0 ? 6 : 1;
  const promoRow = player === 0 ? 0 : 7;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || pieceOwner(p) !== player) continue;
      const type = p.toLowerCase();

      if (type === 'p') {
        const nr = r + dir;
        if (inBounds(nr, c) && !board[nr][c]) {
          if (nr === promoRow) {
            for (const promo of ['q', 'r', 'b', 'n']) {
              moves.push({ from: [r, c], to: [nr, c], promotion: promo });
            }
          } else {
            moves.push({ from: [r, c], to: [nr, c] });
            const nnr = r + dir * 2;
            if (r === startRow && !board[nnr][c]) {
              moves.push({ from: [r, c], to: [nnr, c] });
            }
          }
        }
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (!inBounds(nr, nc)) continue;
          const target = board[nr][nc];
          const isCapture = target && pieceOwner(target) === 1 - player;
          const isEp = epTarget && epTarget[0] === nr && epTarget[1] === nc;
          if (isCapture || isEp) {
            if (nr === promoRow) {
              for (const promo of ['q', 'r', 'b', 'n']) {
                moves.push({ from: [r, c], to: [nr, nc], promotion: promo });
              }
            } else {
              moves.push({ from: [r, c], to: [nr, nc] });
            }
          }
        }
      } else if (type === 'n') {
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && pieceOwner(board[nr][nc]) !== player) {
            moves.push({ from: [r, c], to: [nr, nc] });
          }
        }
      } else if (type === 'b' || type === 'r' || type === 'q') {
        const dirs =
          type === 'b'
            ? [[-1,-1],[-1,1],[1,-1],[1,1]]
            : type === 'r'
            ? [[-1,0],[1,0],[0,-1],[0,1]]
            : [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (inBounds(nr, nc)) {
            const target = board[nr][nc];
            if (!target) {
              moves.push({ from: [r, c], to: [nr, nc] });
            } else {
              if (pieceOwner(target) !== player) moves.push({ from: [r, c], to: [nr, nc] });
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      } else if (type === 'k') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (inBounds(nr, nc) && pieceOwner(board[nr][nc]) !== player) {
              moves.push({ from: [r, c], to: [nr, nc] });
            }
          }
        }
        // Castling
        const homeRow = player === 0 ? 7 : 0;
        const canK = player === 0 ? castling.wK : castling.bK;
        const canQ = player === 0 ? castling.wQ : castling.bQ;
        const ownRook = player === 0 ? 'R' : 'r';
        if (r === homeRow && c === 4 && !isSquareAttacked(board, homeRow, 4, 1 - player)) {
          if (
            canK &&
            board[homeRow][7] === ownRook &&
            !board[homeRow][5] &&
            !board[homeRow][6] &&
            !isSquareAttacked(board, homeRow, 5, 1 - player) &&
            !isSquareAttacked(board, homeRow, 6, 1 - player)
          ) {
            moves.push({ from: [homeRow, 4], to: [homeRow, 6] });
          }
          if (
            canQ &&
            board[homeRow][0] === ownRook &&
            !board[homeRow][1] &&
            !board[homeRow][2] &&
            !board[homeRow][3] &&
            !isSquareAttacked(board, homeRow, 3, 1 - player) &&
            !isSquareAttacked(board, homeRow, 2, 1 - player)
          ) {
            moves.push({ from: [homeRow, 4], to: [homeRow, 2] });
          }
        }
      }
    }
  }
  return moves;
}

export function getLegalMovesForBoard(board, castling, epTarget, player) {
  const pseudo = getPseudoMoves(board, castling, epTarget, player);
  return pseudo.filter((m) => {
    const res = applyBoardMove(board, castling, epTarget, m);
    return !isInCheck(res.board, player);
  });
}

export function getLegalMoves(state, player = state.currentPlayer) {
  return getLegalMovesForBoard(state.board, state.castling, state.epTarget, player);
}

function hasInsufficientMaterial(board) {
  const minors = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const t = p.toLowerCase();
      if (t === 'k') continue;
      if (t === 'p' || t === 'r' || t === 'q') return false;
      minors.push({ t, sqColor: (r + c) % 2 });
    }
  }
  if (minors.length <= 1) return true; // K vs K, K+N vs K, K+B vs K
  if (minors.length === 2 && minors[0].t === 'b' && minors[1].t === 'b') {
    return minors[0].sqColor === minors[1].sqColor;
  }
  return false;
}

export function create(seed = 1) {
  return {
    board: cloneBoard(INITIAL_ROWS),
    currentPlayer: 0, // 0 = White (Blue), 1 = Black (Red)
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    epTarget: null,
    halfmoveClock: 0,
    moveCount: 0,
    captured: [[], []], // [capturedByWhite, capturedByBlack]
    lastMove: null,
    inCheck: false,
    phase: 'playing',
    winner: null,
    endReason: null,
    events: [],
    seed,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'move') {
    return { ...state, events };
  }

  const legal = getLegalMoves(state, state.currentPlayer);
  const [fr, fc] = action.from || [];
  const [tr, tc] = action.to || [];
  const promo = action.promotion ? action.promotion.toLowerCase() : undefined;

  const matched = legal.find(
    (m) =>
      m.from[0] === fr &&
      m.from[1] === fc &&
      m.to[0] === tr &&
      m.to[1] === tc &&
      (!m.promotion || !promo || m.promotion === promo)
  );
  if (!matched) return { ...state, events };

  const res = applyBoardMove(state.board, state.castling, state.epTarget, {
    ...matched,
    promotion: promo || matched.promotion,
  });

  const nextCaptured = [state.captured[0].slice(), state.captured[1].slice()];
  if (res.captured) nextCaptured[state.currentPlayer].push(res.captured);

  const nextHalfmove = res.isPawnMove || res.captured ? 0 : state.halfmoveClock + 1;
  const nextPlayer = 1 - state.currentPlayer;
  const oppInCheck = isInCheck(res.board, nextPlayer);
  const oppMoves = getLegalMovesForBoard(res.board, res.castling, res.epTarget, nextPlayer);

  let phase = 'playing';
  let winner = null;
  let endReason = null;

  if (oppMoves.length === 0) {
    if (oppInCheck) {
      phase = 'won';
      winner = state.currentPlayer;
      endReason = 'checkmate';
      events.push({ type: 'win', winner, reason: 'checkmate' });
    } else {
      phase = 'draw';
      winner = 'draw';
      endReason = 'stalemate';
      events.push({ type: 'draw', reason: 'stalemate' });
    }
  } else if (nextHalfmove >= 100) {
    phase = 'draw';
    winner = 'draw';
    endReason = '50-move';
    events.push({ type: 'draw', reason: '50-move' });
  } else if (hasInsufficientMaterial(res.board)) {
    phase = 'draw';
    winner = 'draw';
    endReason = 'insufficient-material';
    events.push({ type: 'draw', reason: 'insufficient-material' });
  } else {
    events.push({ type: 'move', from: matched.from, to: matched.to, inCheck: oppInCheck });
  }

  return {
    ...state,
    board: res.board,
    currentPlayer: phase === 'playing' ? nextPlayer : state.currentPlayer,
    castling: res.castling,
    epTarget: res.epTarget,
    halfmoveClock: nextHalfmove,
    moveCount: state.moveCount + 1,
    captured: nextCaptured,
    lastMove: { from: matched.from, to: matched.to },
    inCheck: oppInCheck,
    phase,
    winner,
    endReason,
    events,
  };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    currentPlayer: state.currentPlayer,
    inCheck: state.inCheck,
    endReason: state.endReason,
  };
}

export function inspect(state) {
  const pieceCounts = { white: 0, black: 0 };
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      if (p) pieceCounts[pieceOwner(p) === 0 ? 'white' : 'black']++;
    }
  }
  return {
    turn: state.currentPlayer === 0 ? 'White' : 'Black',
    moveCount: state.moveCount,
    inCheck: state.inCheck,
    legalMoves: getLegalMoves(state).length,
    pieces: pieceCounts,
  };
}
