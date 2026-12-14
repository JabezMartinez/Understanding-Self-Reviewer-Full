# Understanding the Self Reviewer

A simple web reviewer for the *Understanding the Self* course, built with HTML, CSS and JavaScript. It has lesson summaries, practice questions and trivia.

## Features

- Summaries and full notes for 12 lessons, grouped into 3 chapters
- 54 practice questions, each labeled by type
- Filters by lesson and question type
- Shuffled questions, instant feedback and a running score
- 14 trivia items
- Light and dark mode, based on your device setting

## Question types

| Type | What you do |
|---|---|
| Multiple choice | Pick one answer |
| Situational | Apply an idea to a case |
| True or false | Decide if the statement is correct |
| Identification | Type the term or name |
| Enumeration | List all items, separated by commas |

## How to run

1. Put `index.html`, `style.css`, `notes.js` and `script.js` in the same folder.
2. Open `index.html` in a web browser.

No installation is needed. An internet connection only loads the custom fonts; without it, the page uses your device's fonts.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `style.css` | Design and layout |
| `notes.js` | Full notes and extra questions |
| `script.js` | Summaries, questions, trivia and quiz logic |

## Adding questions

In `script.js`, each lesson has its own list of questions. Add a line in one of these formats:

```js
["M", "Question?", ["Correct answer", "Wrong", "Wrong", "Wrong"]],
["S", "Situation and question?", ["Correct answer", "Wrong", "Wrong", "Wrong"]],
["T", "Statement.", "True"],
["I", "Question?", "answer|other accepted answer"],
["E", "List the items.", ["first", "second", "third"]]
```

## Notes

- Your score resets when you reload or restart.
- The lessons are based on *Understanding the Self* by Alata, Caslib, Serafica and Pawilen. The book was a scanned PDF read with text recognition, so check exact names and terms against your copy.
- Some trivia comes from general knowledge and is not in the book.
