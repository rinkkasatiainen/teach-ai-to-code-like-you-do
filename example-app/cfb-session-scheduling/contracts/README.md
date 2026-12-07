# cfb-session-scheduling — contracts

The **wire contract** Session Scheduling depends on:

- `be-responses/get-schedule.example.json` — the schedule returned by
  `GET /api/schedule/{eventId}`: the conference name plus its days and rooms.

Scheduling only *reads* this. Note it carries `name`, `days` and `rooms` but **no
sessions** — sessions are Session Discovery's concern. Same conference, a
different slice of the model, owned here. There is no single schema shared with
the other capabilities.

Use it as a contract test: the provider proves `GET /api/schedule/{eventId}`
returns this shape; the consumer proves it only relies on the fields here.
