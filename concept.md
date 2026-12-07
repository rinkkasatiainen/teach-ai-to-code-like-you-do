# Teach AI to Code Like You Do

## Core idea

Teaching AI to code like an experienced engineer is not primarily about writing better prompts or documenting best practices.

It is about **turning tacit engineering knowledge into tested, explicit, executable knowledge** through a continuous synthesis loop.

> **The AI isn't just learning how you code. You are learning what you know about coding.**

---

# The Synthesis Loop

```text
Reference → Document → Experiment → Encode
     ↑                              │
     └──────────────────────────────┘
```

The **whole loop is synthesis**.

Synthesis is not a single step. It is the process of progressively combining examples, observations, explanations, experiments, and results into a more useful model of what we know.

## 1. Reference — Establish

**Question:** What does good look like?

Build references from tacit engineering knowledge: examples of code, architecture, designs, decisions, etc. that an experienced engineer recognizes as good.

The reference grounds the process in **examples rather than abstract principles**.

Key verb:

> **Establish** — set something up as a basis, standard, or point of reference.

Related words:

* define
* identify
* ground
* benchmark
* exemplify

---

## 2. Document — Characterize

**Question:** What makes it good?

Characterize the qualities that cause us to judge the reference as good.

This is the move from **tacit → explicit**.

The important operation isn't merely documentation. It is **metacognitive articulation**:

> “What am I seeing or judging that I normally don't articulate?”

Key verb:

> **Characterize** — describe the distinctive qualities or features of something.

Related words:

* articulate
* describe
* specify
* delineate
* explain
* codify

---

## 3. Experiment — Interrogate

**Question:** Does my characterization actually hold?

Test the characterization in different contexts.

Look for:

* where it holds
* where it breaks
* edge cases
* counterexamples
* contradictions
* things the original explanation failed to capture

This prevents us from simply **rationalizing our intuition**.

Key verb:

> **Interrogate** — examine something closely and critically.

Related words:

* test
* probe
* examine
* scrutinize
* investigate
* challenge

The important point is that the experiment is not merely verification. It is **learning**.

---

## 4. Encode — Operationalize

**Question:** Can an agent actually use what we've learned?

Turn the resulting knowledge into something executable by another agent:

* skills
* procedures
* instructions
* examples
* constraints
* heuristics
* patterns

**Externalization** is the mechanism: knowledge moves from the engineer's head into an artifact.

**Operationalization** is the goal: the artifact becomes something that can actually guide action.

Key verbs:

> **Encode** — represent knowledge in a form that can be stored, transmitted, or processed.

> **Operationalize** — turn an abstract idea into something that can actually be applied.

Related words:

* codify
* formalize
* implement
* proceduralize
* instantiate
* make actionable

---

# Tacit → Explicit → Executable

A useful conceptual progression is:

```text
TACIT
“I know good when I see it.”
        ↓
EXPLICIT
“I can explain what makes it good.”
        ↓
TESTED
“I've checked whether that explanation generalizes.”
        ↓
EXECUTABLE
“An agent can use this knowledge.”
```

Do **not** imply that all tacit knowledge can simply be converted into explicit knowledge.

Some tacit knowledge is difficult or impossible to completely articulate.

The goal is instead:

> **Progressively surface, test, and encode the parts of tacit knowledge that can be made useful to an agent.**

---

# Metacognition

## Definition

**Metacognition** is thinking about your own thinking.

More precisely, it is the ability to monitor and regulate one's own cognitive processes: noticing what you know, what you don't know, how you reached a judgment, whether a strategy is working, and when it should change.

Useful distinction:

> **Cognition:** “Is this code good?”
> **Metacognition:** “How did I decide this code is good?”

Metacognition is highly relevant to the loop.

### Where it appears

| Loop stage | Metacognitive activity                                       |
| ---------- | ------------------------------------------------------------ |
| Reference  | Notice what you recognize as good                            |
| Document   | Articulate why you judge it as good                          |
| Experiment | Monitor whether your mental model predicts outcomes          |
| Encode     | Abstract the resulting understanding into reusable knowledge |

The loop therefore isn't just “document your best practices.”

It creates an **external feedback loop around your own cognition**.

---

# Epistemology

## Definition

**Epistemology** is the study of knowledge: what knowledge is, how it is acquired, what justifies it, and what its limits are.

Useful questions:

* What do I know?
* Why do I believe it?
* What evidence supports it?
* Does the belief survive testing?
* What are the limits of the knowledge?
* Can the knowledge be transferred?

### Metacognition vs. epistemology

|               | Metacognition                        | Epistemology                                |
| ------------- | ------------------------------------ | ------------------------------------------- |
| Core question | How am I thinking/knowing?           | What is knowledge and what justifies it?    |
| Focus         | One's own cognitive processes        | Knowledge more generally                    |
| Example       | “Why did I judge this code as good?” | “What makes that judgment reliable?”        |
| Role in loop  | Surface and articulate cognition     | Test the basis and reliability of knowledge |

A useful framing:

> **Epistemology is the philosophical frame. Metacognition is the practical cognitive skill.**

The loop can therefore be described as **an applied epistemic process for engineering knowledge**.

---

# Externalization

Externalization is the act of moving knowledge or cognition from inside the mind into an external representation:

* writing
* diagrams
* architecture
* code
* documentation
* examples
* checklists
* AI skills

The important insight is that these artifacts don't merely **record** cognition.

They can become part of the **cognitive system** itself.

That connects the loop to ideas such as:

* cognitive offloading
* distributed cognition
* external representations
* knowledge flow

---

# The Three Cognitive Layers

A useful framing for the talk:

### Cognition

> **Write the code.**

### Metacognition

> **Notice and articulate how you decide what good code is.**

### Epistemology

> **Test whether those judgments and explanations constitute reliable knowledge.**

### AI skill

> **Encode the resulting knowledge so another agent can act on it.**

---

# A concise formulation

> **Use metacognition to surface tacit engineering knowledge, experimentation to test it, and encoding to turn the resulting knowledge into executable AI skills.**

Or:

> **A synthesis loop for turning tacit engineering knowledge into tested, explicit, executable knowledge.**

Or, more provocative:

> **Teaching AI to code like you do means doing epistemology on your own engineering practice.**

---

# Vocabulary Map

| Concept                     | Primary word           | Alternatives                                  |
| --------------------------- | ---------------------- | --------------------------------------------- |
| Whole process               | **Synthesis**          | integration, consolidation, combination       |
| Set the basis               | **Establish**          | define, ground, identify, benchmark           |
| Make qualities explicit     | **Characterize**       | articulate, describe, specify                 |
| Critically test             | **Interrogate**        | probe, examine, challenge, test               |
| Make actionable             | **Operationalize**     | implement, instantiate, enact                 |
| Represent knowledge         | **Encode**             | codify, formalize, represent                  |
| Point of comparison         | **Reference**          | exemplar, model, benchmark, standard          |
| Record knowledge            | **Document**           | capture, record, describe                     |
| Learn through testing       | **Experiment**         | test, trial, probe, explore                   |
| Unarticulated know-how      | **Tacit knowledge**    | implicit, experiential, embodied knowledge    |
| Articulated knowledge       | **Explicit knowledge** | codified, formalized knowledge                |
| Thinking about thinking     | **Metacognition**      | cognitive self-monitoring                     |
| Theory of knowledge         | **Epistemology**       | theory of knowledge, inquiry into knowledge   |
| Moving cognition outward    | **Externalization**    | cognitive offloading, external representation |
| Making knowledge executable | **Operationalization** | proceduralization, implementation             |

---

# Useful Sources

## Dictionaries

* [Oxford Learner's Dictionaries — synthesis](https://www.oxfordlearnersdictionaries.com/definition/english/synthesis)
* [Oxford Learner's Dictionaries — establish](https://www.oxfordlearnersdictionaries.com/definition/english/establish)
* [Oxford Learner's Dictionaries — characterize](https://www.oxfordlearnersdictionaries.com/definition/english/characterize)
* [Oxford Learner's Dictionaries — interrogate](https://www.oxfordlearnersdictionaries.com/definition/english/interrogate)
* [Oxford Learner's Dictionaries — encode](https://www.oxfordlearnersdictionaries.com/definition/english/encode)
* [Oxford Learner's Dictionaries — epistemology](https://www.oxfordlearnersdictionaries.com/definition/english/epistemology)

## Epistemology

* [Stanford Encyclopedia of Philosophy — Epistemology](https://plato.stanford.edu/entries/epistemology/)
* [Oxford Academic — Oxford Handbook of Epistemology](https://academic.oup.com/edited-volume/28233)

## Tacit and explicit knowledge

* [Oxford Academic — Tacit knowledge and the biological weapons regime](https://academic.oup.com/spp/article/41/5/597/1636559)
* [Oxford Academic — Taxonomy of knowledge forms](https://academic.oup.com/view-large/100169239)
* [Polanyi Society — Glossary of Polanyi's terminology](https://polanyisociety.org/glossary-of-polanyis-terminology/)

## Core intellectual lineage

Michael Polanyi is an important source for the tacit/explicit distinction and the idea that **“we know more than we can tell.”**

The central idea is that skilled practice contains knowledge that isn't necessarily reducible to explicit rules. This is particularly relevant to experienced software engineers: much of what an expert recognizes as “good” may initially exist as tacit judgment rather than articulated criteria.
