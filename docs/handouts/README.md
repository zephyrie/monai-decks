# Volume F handouts

Plain-text copies of three slides from 401 Volume F, "Working with coding agents", for anyone who wants to try them
after the talk. Download a file, or open it and copy the text.

| File | Slide | Use it to |
| --- | --- | --- |
| [spleen-prompt-card.txt](spleen-prompt-card.txt) | A prompt card states every setting and the evidence | Paste into any coding agent as a worked example. It builds the training preprocessing for MSD Task09 Spleen with MONAI 1.6.1 and asks for evidence you can read. |
| [spleen-prompt-card-blanks.txt](spleen-prompt-card-blanks.txt) | Leave the key decisions blank, then fill them in | Practise the decisions. Write a value and a reason in each blank before you paste it. |
| [AGENTS.example.md](AGENTS.example.md) | An AGENTS.md gives every task the same rules | Start an instruction file at the root of a repository. Adapt the rules to your project. |

Before you paste a card, write down what you expect the evidence to show, such as the label values after resampling.
Then compare the agent's printed output with what you wrote.

Many coding agents read AGENTS.md, including Codex, OpenCode and GitHub Copilot. Claude Code reads CLAUDE.md first and
Gemini CLI reads GEMINI.md, so point those at AGENTS.md, or copy the rules into their file. Check your agent's
documentation, because this changes often.

The prompt card uses public data (the Medical Segmentation Decathlon, CC BY-SA 4.0). On clinical data, ask for counts
instead of case IDs, so patient identifiers stay out of the agent's context.

These files are made from the slides by `tools/handouts.py`, so they match the deck.
