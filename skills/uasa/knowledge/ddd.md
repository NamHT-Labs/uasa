# Domain-driven design

Useful where the difficulty is in the business and not in the technology. For forms over tables it is a burden: use the words and the borders, leave out the rest.

## Strategic: the part that is almost always worth it

- **Ubiquitous language:** one word, one meaning, the same in conversation, documents and code. If a developer has to translate, faults hide in the translation.
- **Bounded context:** the area within which a word has one meaning. *Patient* at the front desk is a name and a phone number; for billing it is a payer. Two contexts, two models, one identifier in common.
- **Kinds of areas:** *core* is why the product exists: the best people, your own code. *Supporting* is necessary: keep it simple. *Generic* (login, payment, mail) is bought or taken over.

**Finding borders.** Look for: a word that changes its meaning; another person who decides; another rhythm of change; data that is only looked at but not changed here; the sentence "that is not our business". Tables, screens and nouns are bad borders.

**How contexts relate.** Decide on purpose who follows whom: *partners* plan together; a *supplier* listens to its *customer*; a *conformist* takes what it gets; an *anti-corruption layer* translates; a *published language* is a contract for everybody. A *shared kernel* must be small, and both must want it.

## Tactical: only in the core

| Building block | Is | Test |
|---|---|---|
| **Entity** | something with an identity that lasts while its values change | if two have the same values, are they still two? |
| **Value object** | defined by its values, unchangeable: money, a time range, an address | could you replace it by an equal one without anybody noticing? |
| **Aggregate** | things that must be right *together at every moment*, changed through one root | which rule would break if two people changed its parts at once? |
| **Domain service** | a rule that belongs to no single thing | is it really a rule, and not a workflow? |
| **Domain event** | a fact in the past tense: *AppointmentCancelled* | would somebody in the business say this sentence? |

**Aggregates are borders of transactions.** Keep them small: only what a rule needs to be right at once. Refer to others by identifier. One transaction changes one aggregate; what may follow a moment later, follows by event.

A rule about *many* things of the same kind ("no two appointments of a doctor overlap") does not fit into one small aggregate. Either the doctor's day is the aggregate, or the database guards the rule. Decide it, and write it down.

## Common mistakes

Building blocks everywhere and no common language. Aggregates cut like tables. A context for every noun. One "customer" for the whole company. Events that are commands in the past tense ("EmailShouldBeSent").
