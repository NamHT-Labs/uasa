# Design patterns

Begin with the problem in the left column. If you cannot point to it in your code, you do not need the pattern. In many languages a function, a map or a closure does the same as the classes in the book.

## Creating

| Problem | Pattern | Often enough | Careful |
|---|---|---|---|
| Which class to create depends on data | **Factory method** | a function, or a map from key to constructor | a factory with one product |
| Whole families must fit together (one provider's store, queue and mail) | **Abstract factory** | choosing at one place, at the start | two families are rarely real |
| Many optional parts, and rules between them | **Builder** | named arguments, an options object | builders for three fields |
| Exactly one must exist | **Singleton** | create it once at the start and pass it on | global state; tests influence each other |
| Copying is cheaper or safer than building | **Prototype** | copying an immutable value with changes | shallow copies that share inner objects |

## Combining

| Problem | Pattern | Often enough | Careful |
|---|---|---|---|
| An outside interface does not fit yours | **Adapter** | - (use it at every border to a vendor) | their types leaking through |
| Two things vary independently (message × channel) | **Bridge** | passing one into the other | before there are two of each |
| A tree treated like a single item | **Composite** | a recursive type | operations that only make sense for leaves |
| Add caching, logging, retries without touching the original | **Decorator** | middleware, a higher-order function | the order matters and nobody wrote it down |
| A complicated part needs a simple front | **Facade** | a module with a small public side | it slowly learns business rules |
| Control access, or delay loading | **Proxy** | a decorator | a network call that looks like a local one |
| Very many equal small objects | **Flyweight** | interning, a cache | without having measured |

## Behaving

| Problem | Pattern | Often enough | Careful |
|---|---|---|---|
| Several ways to do one thing, chosen at run time | **Strategy** | a function as a parameter | one strategy |
| Others must know that something happened | **Observer** | a callback, events in the process | loops; order; errors that disappear |
| An action has to be stored, queued, undone or logged | **Command** | a plain data record and a handler | a class for every method call |
| Behaviour depends on the state, and only some changes are allowed | **State** | a table of allowed transitions | flags such as `isPaid && !isSent` spread around |
| Same steps, different details | **Template method** | a function that takes the varying steps | deep inheritance |
| Several handlers, one of them takes it | **Chain of responsibility** | middleware, a list of rules | nobody handles it, and nobody notices |
| Many objects talk to many | **Mediator** | one coordinating function | it becomes the place for everything |
| Walk through something without knowing its inside | **Iterator** | built into the language | - |
| New operations on a fixed set of types | **Visitor** | pattern matching | types that still change |
| Save a state and return to it | **Memento** | immutable snapshots | size; secrets in the snapshot |
| A small language | **Interpreter** | configuration, an existing parser | your own programming language by accident |

## In a blueprint

Name a pattern only where a developer would otherwise go wrong, with one line: *problem → pattern → where*. Three or four are normal. A list of twenty says that nobody chose.
