# HAYATE-01 (疾風)

HAYATE-01 is a USI-compatible shogi engine written in JavaScript. It managed to beat me (the developer), although it is still relatively weak against stronger engines.

It is the parent engine of [10-ETAYAH](https://github.com/teek892022-blip/10-ETAYAH), an experimental engine designed to play bad moves instead of good ones.

[日本語の説明・詳しい使用方法](README.txt)

## Getting started

1. Download and extract the entire ZIP archive.
2. Install **Node.js 22 or later** and make sure `node.exe` is on your PATH.
3. In a USI-compatible GUI such as Shogidokoro or ShogiConnect, register `HAYATE.exe` as an engine.
4. Keep `hayate.cjs` in the same directory as the EXE. The engine should identify itself as `HAYATE-01`.

The EXE is an unsigned Windows x64 launcher for Node.js, not a standalone native engine. No npm packages, external evaluation files, or Internet connection are required to run the engine locally.

Alternatively, launch the engine directly with:

```sh
node hayate.cjs
```

Type `usi` to check for `usiok`, and `quit` to exit. Use `Test.bat` on Windows to run the included tests.

## Engine design

- Legal move generation, SFEN handling, and repetition detection derived from AYAME-01.
- Handcrafted evaluation based on material, piece placement, mobility, and king safety; no NNUE or opening book.
- Iterative deepening, principal variation search (PVS), quiescence search, check extensions, late move reductions, and null-move pruning.
- History and killer-move heuristics, incremental Zobrist hashing, and a fixed-size transposition table.
- One search worker.

| USI option | Default | Range |
| --- | ---: | ---: |
| MaxThinkMs | 10000 ms | 10–600000 ms |
| DepthLimit | 32 | 1–48 |

Pondering, dedicated mate solving, entering-king declaration, and MultiPV are not implemented. Time limits are targets rather than hard real-time guarantees, and reported mate scores are search estimates, not formal proofs.

## Benchmark against AYAME-01

The following results were obtained locally under matched nominal per-move time settings on Linux with Node.js 24.24.0.

| Version | Time per move | Games | HAYATE wins | Draws | Losses |
| --- | ---: | ---: | ---: | ---: | ---: |
| Final | 350 ms | 24 | 24 | 0 | 0 |
| Final | 1000 ms | 2 | 2 | 0 | 0 |
| Earlier pilot | 180 ms | 8 | 8 | 0 | 0 |

All 34 games ended in mate. The 350 ms matches used 12 starting positions with both colors. The 1000 ms matches used the standard initial position with both colors. The pilot used an earlier engine build. These results do not establish an official Elo or a win rate against other engines. Time forfeits were not adjudicated.

Open [Replay.html](Replay.html) locally in a browser to replay the matches. The raw records and summary are available in `kifu/`, `results/`, and [results.csv](results.csv).

## Testing and distribution

From the extracted project directory:

```sh
node test/smoke.cjs
node test/verify.cjs
```

The first command tests the engine's USI communication. The second independently replays the 34 recorded games and checks the final mate positions. Launcher build sources are in `launcher/`; rebuilding the launcher requires Python 3 and GNU binutils on Linux.

The JavaScript engine has been tested on Linux. The included Windows EXE was rebuilt byte-for-byte from its source, but Windows execution was not tested in this review.

## License

[MIT License](LICENSE).
