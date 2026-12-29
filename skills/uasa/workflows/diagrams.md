# Diagrams people like to look at

**Goal:** one picture answers one question, and is right.

## 1. The question

Who will look at it, and what should they know afterwards? "The architecture" is no question; "what happens when two people book the same time?" is one. One picture for each question, with at most about a dozen boxes; more means an overview and details.

| Question | Type |
|---|---|
| What are the parts, and who talks to whom? | `architecture` |
| Which steps, decisions and ways out? | `workflow` |
| Where does the data come from and go? | `dataflow` |
| What happens in which order between whom? | `sequence` |
| Which states, and who may change them? | `states` |
| Which tables, and how are they linked? | `erd` |
| When does what happen, or what happened? | `timeline` |

## 2. Facts first

Collect boxes and lines from the source: code with file names, `architecture.md`, `data.md`. Every box exists, every line really happens. What you only assume is left out or labelled. The most interesting line is often the one that says no: the guard, the refusal, what happens on failure. Put it in.

## 3. Draw

**If the skill `archify` is installed** and the picture is for a presentation, needs animation or video, or is a type the tool below lacks (classes, trees, waterfalls): use it, by its own instructions.

Otherwise write a description and let the tool draw. It needs only Node.js, and makes an SVG for documents and an HTML page with zoom, focus on a box, light and dark, and export:

```sh
node <UASA home>/tools/diagram.mjs docs/diagrams/booking.json
node <UASA home>/tools/diagram.mjs --kinds
```

```json
{
  "type": "architecture",
  "title": "What the picture says, not what it is",
  "subtitle": "The one thing to remember, in a sentence.",
  "groups": [{ "id": "app", "label": "Application" }],
  "nodes": [
    { "id": "patient", "label": "Patient", "sub": "no account", "kind": "person" },
    { "id": "booking", "label": "Booking", "sub": "locks the doctor first", "kind": "service", "group": "app", "focus": true },
    { "id": "db", "label": "MySQL", "kind": "store" }
  ],
  "edges": [
    { "from": "patient", "to": "booking", "label": "book, move, cancel" },
    { "from": "booking", "to": "db", "label": "one transaction" },
    { "from": "booking", "to": "patient", "label": "409 slot taken", "tone": "danger" }
  ]
}
```

- `erd`: nodes have `columns` with `name`, `type`, `key` (`PK`, `FK`, `UQ`); edges have `fromMany` and `toMany`.
- `sequence`: `participants`, and `steps` with `from`, `to`, `label`, `kind` (`call`, `return`, `async`); `{ "note", "over" }`; `{ "frame": "alt", "label", "steps", "else": [{ "label", "steps" }] }`.
- `timeline`: `lanes` with `items`, each `from` and `to`, or `at`; numbers with a `unit`, or dates.
- `tone`: `async`, `danger`, `success`. `focus`: the one box that matters. `direction`: chosen by itself. `legend`: own names for kinds and tones, or `false`.

The tool refuses what cannot be read: unknown names, boxes without lines, too many of them. It names overlaps. Then change the *content*: shorter labels, fewer lines, a second picture. It places everything itself; there is nothing to push around.

Without Node.js, write Mermaid with the same rules.

## 4. Look at it

Open it and look, if you can. Follow each arrow with the source in hand: right direction, right words? Would somebody who has never seen the system answer the question from step 1? Then fix what is wrong. If you could not look at it, say so.

## 5. Keep it

Description and SVG lie together in the repository, next to the document that shows them, so that a change is a line in the description. In Markdown: `![What it says](diagrams/booking.svg)`, with a text that also helps somebody who cannot see it.
