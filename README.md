# Teach AI to Code Like You Do

AI writes code that works, but not code that looks like *yours*. Instead of the advice of "write better prompts" or
"document best practices", in this session we try to turn what you know about good code into explicit, tested knowledge
an AI agent can act on. The funny thing is that this knowledge is usually tacit: hidden, and mostly only in your head.

> **The AI isn't just learning how you code. You are learning what you know about coding.**

> **Before you start:** install, run the tests and check your AI agent. See [getting-started.md](./getting-started.md).
> See also the app live (how-to in getting-started.md).

**Format:** live, in pairs
**Duration:** ~120 min
**Code:** [`example-app/`](./example-app/) + [`backend-code/`](./backend-code/) · **AI:** any coding agent

## Learning outcome

By the end of this session, you can:

- **Explain** in one sentence why "I know good code when I see it" is not enough for an AI agent.
- **Write down** the qualities that make a piece of reference code good, before asking AI to.
- **Compare** your own description with an AI-written one and name what each missed.
- **Show**, with and without your description, how it changes the code an AI agent writes.
- **Turn** what held up into a skill an agent can load.

1. Connections
2. Loop 1: Reference & Document
3. Loop 2: Experiment & Encode
4. Conclusions
5. Homework: Loop 3 (after the session)

---

## 1) Connections

First things first, make a branch in the repo, only for you!
(See [getting-started.md](./getting-started.md#0-make-a-branch).)

Before we say a word about what good code looks like, let's get a baseline. You'll give the AI a real feature to build
here, cold - no guidance from you - and keep the result. We come back to it at the end and watch it get better as the
loops go on. Write your answers in [learning-log.md](./learning-log.md#connections).

### Run the feature, cold

Do this on a throwaway baseline branch so your main branch stays clean for the rest of the session. From
`teach-ai-to-code-like-you-do/`:

```bash
git switch -c teach-ai/<your-name>-baseline
```

Give your agent the feature prompt - it's in [tips.md](./tips.md#the-feature-prompt) for easy copy-paste:

```text
Add "register to a session" to example-app.

A + button on each session card asks for the participant's name and registers them.
The card shows the new attendee when the server pushes the update.

Backend: add a backend call supporting adding an attendee to a session. It saves the attendee to the inline data structure
and pushes the update over the WebSocket.

Write tests.
```

**Don't help the agent.** When it's done, commit the baseline and switch back to your own branch:

```bash
git add -A && git commit -m "Connections: cold baseline for register-to-a-session"
git switch teach-ai/<your-name>
```

### What would you change? Solo, ~2 min

Read what the agent wrote. Looking at *this* code: what would you change to make it *the way we do it here*? List up to
three. Quantity over quality - you'll revisit this list at the very end →
[learning log](./learning-log.md#connections-list).

**In pairs, ~3 min:** Compare your lists. Find one pattern. **Whole room:** each pair shares that pattern in one
sentence.

---

<a id="loop-1"></a>

## 2) Loop 1: Reference & Document

### Concepts

#### We know more than we can tell

An experienced engineer recognises good code in seconds - but asked *why*, often gives a fraction of the real reasons.
Michael Polanyi called this **tacit knowledge**: *"we know more than we can tell."* An AI agent can only use the part
you can tell.

So the goal is not "write down best practices". It is to move knowledge, step by step, along this ladder:

```text
TACIT        "I know good when I see it."
  ↓
DOCUMENTED   "I can explain what makes it good."
  ↓
TESTED       "I've checked whether that explanation holds."
  ↓
ENCODED      "An agent can use this knowledge."
```

Not everything tacit can be made explicit. The aim is to surface, test and encode **the parts that are useful to an
agent**.

**In pairs, ~1 min:** On which step of the ladder is your team's knowledge of "good code" today? →
[learning log](./learning-log.md#loop-1-ladder)

#### The loop

![The loop: Reference → Document → Experiment → Encode, and back to Reference](./images/circle-text.png)

| Step           | Question                           | Key verb                                                   |
|----------------|------------------------------------|------------------------------------------------------------|
| **Reference**  | What does good look like?          | *Establish*: pick real examples, not abstract principles  |
| **Document**   | What makes it good?                | *Characterize*: say what you normally don't               |
| **Experiment** | Does my description actually hold? | *Interrogate*: look for where it breaks                   |
| **Encode**     | Can an agent use what we learned?  | *Operationalize*: turn it into something an agent follows |

This loop covers the first half: **Reference** and **Document**. Loop 2 takes the second half.

#### Thinking about your thinking

The hard part of *Document* is not the writing. It is noticing your own judgement:

> **Cognition:** "Is this code good?"
> **Metacognition:** "How did I decide this code is good?"

That's why you write your own list **before** you ask the AI. Otherwise its answer becomes your answer.

**In pairs, ~1 min:** In your own words, one sentence: what is the difference between the two questions above? →
[learning log](./learning-log.md#loop-1-metacognition)

### Concrete practice

#### 1. Establish a reference, in pairs, ~3 min

In real life, you'd have the context and awareness of the code you are working with. You see the history, the patterns,
and have a general sense of what is the reality. Which is not the case in this exercise. So, instead of trying to go and
guess what is relevant for this reference, let's use AI to try to find the core of this codebase.

But as a small summary: The frontend is split by business capabilities, and served in HTML page by composition. This
follows the 'Capabilities and Composition' (training to come later) thinking. There definitely are things that could be
improved, but that is part of the challenge of this exercise. If you want to understand the architecture a bit more,
see [tips](./tips.md).

**In pairs, ~3 min:** Skim the code in [`example-app/`](./example-app/). What stands out? Log your first impression →
[learning log](./learning-log.md#loop-1-reference).

#### 2. Characterize it yourselves: solo ~3 min, then in pairs ~4 min

**No AI yet.**

- **Solo:** What would you point out to a new colleague as *the way we do it here* (in this repo, knowing you've seen it
  like 5 mins)?
- **In pairs:** Merge your lists. Star the items you found hard to put into words.

→ [learning log](./learning-log.md#loop-1-own-judgement)

#### 3. Let the AI characterize it, in pairs, ~8 min

Ask your agent:

```text
Read how the solution is built - first only the frontend. This is reference code for how we write code in this codebase.

Describe the qualities that make it good, as guidance another developer or an AI agent could follow
when writing NEW code here. Cover structure, naming, boundaries, data flow, error handling and tests,
whatever actually matters in this code. For each quality, point to a concrete example (file and line).

Write it in the docs/ folder using the Diátaxis framework. Be specific yet succint.
```

Read what it wrote. Don't fix it yet.

#### 4. Compare, in pairs, ~7 min

Put your list next to the AI's document and fill in the table → [learning log](./learning-log.md#loop-1-compare):

- Look at something interesting AI found, and ask it to explain more of it. This is a different zoom level.
- What did the AI see that **we** didn't?
- What did **we** see that the AI missed?
- What did the AI get **wrong**, or state as a rule when it's just a coincidence?
- What could **neither** of us put into words?

**Coverage check:** does the documentation say anything about these? Yes / no is enough:

- contract testing
- builders
- stubbing backend calls, and where the stubs come from
- testing the orchestrator
- testing error handling

Talk in pairs: what is missing, and what looks good when you zoom out?

If the documentation is too long, or reads as too obviously AI-generated, ask the agent to read
[`ai-writing-failure-modes/`](./ai-writing-failure-modes/) and fix the documentation.

**Definition of done**

- [ ] First impression of the code logged
- [ ] Your own list in the learning log, written **before** asking the AI
- [ ] The AI's documentation is in `docs/`, reviewed by you, and committed
- [ ] The comparison table has at least one line in each column

**Debrief, whole room:** one sentence per pair: *what was the hardest thing to put into words?* →
[learning log](./learning-log.md#loop-1-debrief)

---

<a id="loop-2"></a>

## 3) Loop 2: Experiment & Encode

### Concepts

#### A description is a guess until you test it

In Loop 1 you wrote down what makes the reference code good. You don't know yet whether that description changes what
an agent writes. To find out, you need a control - and you already have one: your cold baseline from Connections is the
same task run *without* the docs. Now you run it *with* them.

This loop covers the second half of the loop: **Experiment** and **Encode**.

| Step           | Question                           | In this loop                                                                      |
|----------------|------------------------------------|-----------------------------------------------------------------------------------|
| **Experiment** | Does my description actually hold? | Build one feature again, now with the docs, and compare to baseline. Update docs. |
| **Encode**     | Can an agent use what we learned?  | Turn what held, and what you found missing, into a skill folder                   |

The comparison is where tacit knowledge shows up again. When you look at the agent's code and think *"we would never do
it like that"*, you know something the description doesn't say yet. Write it down. That sentence is what you encode.

#### What a skill is

A skill is a folder an agent loads when a task matches it:

```text
skills/<name>/
├── SKILL.md        when to use it, and the few rules that matter most
└── references/     longer material the agent reads when it needs it
```

`SKILL.md` stays short. Put the detail in `references/`.

**In pairs, ~2 min:** Predict. Will the docs change what the agent writes, compared with your cold baseline - and
where? → [learning log](./learning-log.md#loop-2-predict)

### Concrete practice

#### The feature: register to a session

A `+` button on each session card asks for the participant's name and registers them. The backend gets a new endpoint
that saves the attendee and pushes the update to everyone viewing the event. You change both the frontend and the
backend. [`backend-code/docs/`](./backend-code/docs/) describes the backend as it is today.

#### 1. Set up

Work on your own branch, `teach-ai/<your-name>` (not the `-baseline` branch from Connections). Make sure `yarn install`
has been run in both `example-app/` and `backend-code/`, and open your agent in this folder.

#### 2. Run the same prompt, as in Connections.

Now with addition to 'Read docs/ first and follow it, both for frontend and backend.'

```text
Add "register to a session" to example-app.

A + button on each session card asks for the participant's name and registers them.
The card shows the new attendee when the server pushes the update.

Backend: add a backend call supporting adding an attendee to a session. It saves the attendee to the inline data structure
and pushes the update over the WebSocket.

Write tests.

Read docs/ first and follow it, both for frontend and backend.
```

Don't help the agent. If it asks a question, give the shortest answer. Note anything it asked →
[learning log](./learning-log.md#loop-2-runs). When the timebox ends, commit what you have.

#### 3. Compare, in pairs, ~12 min

Go through both diffs together, next to the reference code. There is no checklist. Some questions to start with:

- Where did the second experiment follow the doc? Did that make the code better?
- What did **both** runs get wrong that you'd fix straight away?
- What did the doc say that made no difference, or made it worse?
- Which file or line in the reference would you point at to explain the difference?

Each time you think *"we'd never do it like that"*, write it as one sentence →
[learning log](./learning-log.md#loop-2-compare).

#### 4. The experiment continues

Go to existing codebase, and prompt the agent to review the code against your docs.

#### 5. If time permits: use the provided docs and run the prompt again

Now, take the docs from 'with-docs' branch and run the prompt again. Do you see difference?

- what's different in the result?
- what's different in the docs?
- any learnings you might get from this.

Log these into [learning log](./learning-log.md#loop-2-with-docs).

#### 6. Encode, in pairs, ~10 min

Turn `docs/` and your sentences from step 3 into a skill. Pick one way:

- **A. Continue in the agent session where you ran with the docs.** If that code was good enough, the agent already
  has the context. Say something along the lines of *"I have the documentation and the example code. I want to create a
  skill from this…"*, and add your sentences from step 3.
- **B. Start a fresh session** in your main checkout with this prompt:

```text
Create a skill in skills/<name>/ for writing code in this repo (example-app and backend-code).

Input: docs/ and our "we'd never do it like that" sentences in learning-log.md (Loop 2).
Keep what the experiment showed to hold. Add each sentence we wrote in the compare step.
Remove what made no difference or was wrong.

SKILL.md: when to use the skill, and the rules that matter most. At most ~40 lines.
Put longer explanations and examples in references/.
```

Read the result. Does every rule come from your doc or your compare sentences? Remove anything the agent added on its
own.

**Optional stretch:** start from a clean branch off your `teach-ai/<your-name>-baseline`, add `skills/<name>/`, and run
the feature prompt again - but replace the *"Read docs/…"* line with *"Use the skill in skills/<name>/"*. Did it change
the code?

**Definition of done**

- [ ] Your prediction is in the learning log, written before the run
- [ ] The with-docs run is committed on your branch (the cold baseline is already committed from Connections)
- [ ] At least three *"we'd never do it like that"* sentences in the learning log
- [ ] `skills/<name>/SKILL.md` exists on your branch, reviewed by you, and committed

**Debrief, whole room:** one sentence per pair: *what did the doc change, and what did it miss?* →
[learning log](./learning-log.md#loop-2-debrief)

---

## 4) Conclusions

#### 1. Gallery, whole room

Each pair posts the three rules from their `SKILL.md` they are most sure about. Read the others in silence first.

Then one question to the room: *what did another pair write down that you knew, but didn't say?* →
[learning log](./learning-log.md#conclusions-gallery)

#### 2. Back to the start

Open your [Connections list](./learning-log.md#connections-list): what you'd have changed in the cold baseline run. If
you still have it, put the baseline diff next to your Loop 2 and skill runs and watch it get better.

**Solo, ~2 min:** For each item: is it now written down as a rule an agent can use? Cross out, rewrite, or add one →
[learning log](./learning-log.md#conclusions-back)

#### 3. One commitment

**Solo, ~1 min:** Finish the sentence: *"Next time I correct the same thing in AI-written code, I will ___."* →
[learning log](./learning-log.md#conclusions-commitment)

Share it with the room in one sentence.

---
  
## 5) Homework: Loop 3

Run the loop once more, on your own. First close the loop on today's skill, then start one on your own code.

#### 1. Test today's skill, solo, ~20 min

In the session you encoded the skill but didn't test it. On a clean branch off your `teach-ai/<your-name>-baseline`,
add `skills/<name>/` and run the feature prompt again, with the *"Read docs/…"* line replaced by *"Use the skill in
skills/<name>/."* Compare the result with your cold baseline and your with-docs run.

Did the skill fix what you wrote down as *"we'd never do it like that"*? If not, is the rule missing, unclear, or
ignored? → [learning log](./learning-log.md#homework-skill)

Add a task to remove attendee from the entry. See how that works. Does it produce a real RESTful API? If not, how would 
you change it? What parts of the test did not survive when the skill meets the real world? 

#### 2. Start the loop on your own code, solo, ~40 min

1. **Reference.** Pick one piece of code from your own work that you'd show a new colleague as *the way we do it
   here*.
2. **Document.** Write your own list first, no AI. Then let the agent describe it, with the prompt from Loop 1. Compare.
3. **Experiment.** Pick a small task in that code. Run it without and with the description.
4. **Encode.** Turn what held, and what you found missing, into a skill.

Log each step → [learning log](./learning-log.md#homework-own-code)

**Definition of done**

- [ ] Today's skill tested with a third run, and the result logged
- [ ] One reference from your own code, with your own list written before the AI's
- [ ] One small task run without and with the description
- [ ] A first skill for your own code, even if it has only three rules

---

## Finished?

[back to root](../README.md)
