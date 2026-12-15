# ADR 0001: Bugsweeper ranking

* **Status:** accepted
* **Date:** 2026-12-15

## Context

Bugsweeper is the minesweeper of MaylethOS XP. Visitors asked for a ranking, so a nickname and a time have to be stored and shown to everyone.

A portfolio does not need anti-cheat measures. I use it to practise real backend decisions, so the ranking is designed as if the scores mattered, and its limits are written down here.

## Decision

* **The server measures the time.** `POST /api/bugsweeper/games` stores the start time in Redis and returns a `gameId`. `POST /api/bugsweeper/games/{gameId}/finish` computes the seconds on the server, so a client cannot send a fake time.
* **Each game counts once.** Finishing and saving use Redis `HSETNX`, which is atomic: a second call gets `409 Conflict`. Games expire after one hour, so lost games clean themselves up.
* **The record is known before saving.** `finish` tells whether the time beats the current record, so the win dialog can say "New record!" before the visitor types a nickname.
* **One row per nickname, best time only.** The nickname is compared in lower case. A PostgreSQL upsert (`INSERT ... ON CONFLICT ... DO UPDATE ... WHERE`) only replaces a slower time, in a single statement, so two saves at the same time cannot overwrite a better score.
* **Nicknames are validated twice.** The contract allows 3 to 16 letters (accents and ñ included), digits, single spaces, `-` and `_`, so no HTML or emoji reaches the database. The backend also rejects a short list of blocked words, comparing whole words without accents or letter case.
* **Rate limits.** 60 games and 5 scores per client and hour, with the same Redis rate limiter as the contact form and the buzz, keyed by a hash of the IP.
* **The ranking is public and anonymous.** Only nickname and seconds are stored and shown; no IP or other personal data is saved.

## Consequences

* The time cannot be faked, but **a win cannot be verified**: the server does not know the board, so someone could call `finish` without playing. Checking it would mean generating the board on the server and sending it every click, so the game would wait for the network on each move. For a casual game I prefer it to stay instant, and I keep full server-side validation as a possible next step.
* **A nickname has no owner.** Anyone can play with someone else's nickname. Since only better times are saved, that can never make a stored time worse.
* The blocked word list matches whole words only. It does not catch a blocked word glued to another one, but it never blocks innocent nicknames that merely contain one.
* Game state lives in Redis and scores in PostgreSQL. Losing Redis only loses games in progress.
