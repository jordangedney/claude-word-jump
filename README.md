# word-jump

An [avy](https://github.com/abo-abo/avy)-style word jump for the Claude Code
prompt box, in the terminal. Press the trigger, every word of the draft you
are writing gets a letter in front of it, and typing that letter puts the
cursor at the start of that word.

## Use

- **Trigger:** `shift+escape`, or the chord `ctrl+x j`. Many terminals send
  shift+escape as a plain escape unless they speak the kitty keyboard
  protocol; where nothing happens, use the chord.
- **Labels:** the draft dims and each word gets a bold home-row letter
  (`a s d f g h j k l`, then the other rows). With more than 26 words every
  label is two letters, and the first key narrows the set.
- **Jump:** type a label; the cursor lands on that word's first character.
- **Cancel:** escape, the trigger again, or any key that is no label. A stray
  character is swallowed, not typed; cursor moves and deletions go through.

A word is a run of letters, digits and underscores, so `foo.bar` gets two
labels.

## Install

At the prompt of a terminal session:

```
/plugin install word-jump --marketplace jordangedney/claude-word-jump
```

Answer `y` to add the marketplace, then pick a scope (Enter takes the user
scope).

From a shell:

```
claude plugin install word-jump --marketplace jordangedney/claude-word-jump
```

In the desktop app, where `/plugin` does not run: click + next to the prompt
box, then Plugins, Add marketplace with `jordangedney/claude-word-jump`, then
Add plugin. The jump itself is a terminal feature.

## Develop

```
make test      # claude plugin test .
make validate  # claude plugin validate .
make run       # a session with this copy loaded
```
