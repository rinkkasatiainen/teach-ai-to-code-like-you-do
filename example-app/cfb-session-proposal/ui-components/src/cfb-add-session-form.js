// Step 6 - same add form as Step 5, but the session-format radio group is now a
// form-associated custom element <cfb-session-format> (owned by Session
// Categorization; composed here in the DOM). The submit path is unchanged:
// checkValidity / reportValidity / FormData still work, because
// <cfb-session-format> reports its value and validity through ElementInternals.
// It feeds the session's `sessionType` field via name="session-type" — "format"
// is categorization's term for the same concept the read model calls the type.
import { cfbSessionCreated } from './session-events.js'

function parseSpeaker(raw) {
    const name = raw.trim()
    if (!name) return []
    const initials = name
        .split(/\s+/)
        .map(part => part[0]?.toUpperCase() ?? '')
        .join('')
    return [{ initials, name }]
}

export class CfbAddSessionForm extends HTMLElement {
    static elementName = 'cfb-add-session-form'

    #tags = []

    connectedCallback() {
        this.#render()
        this.addEventListener('submit', this.#onSubmit)
        this.#trigger().addEventListener('click',  this.#onTriggerClick)
        this.#dialog().addEventListener('close', this.#onDialogClose)
        this.#cancel().addEventListener('click', this.#onCancelClick)
        this.#close().addEventListener('click', this.#onCancelClick)
        this.#tagInput().addEventListener('keydown', this.#onTagKeydown)
        this.#tagInput().addEventListener('input', this.#onTagInput)
        this.#tagChips().addEventListener('cfb-dismiss', this.#onChipRemove)
    }

    disconnectedCallback() {
        this.removeEventListener('submit', this.#onSubmit)
        this.#trigger().removeEventListener('click',  this.#onTriggerClick)
        this.#dialog().removeEventListener('close', this.#onDialogClose)
        this.#cancel().removeEventListener('click', this.#onCancelClick)
        this.#close().removeEventListener('click', this.#onCancelClick)
        this.#tagInput().removeEventListener('keydown', this.#onTagKeydown)
        this.#tagInput().removeEventListener('input', this.#onTagInput)
        this.#tagChips().removeEventListener('cfb-dismiss', this.#onChipRemove)
    }

    // ── DOM helpers ───────────────────────────────────────────────

    #dialog     = () => this.querySelector('dialog')
    #trigger    = () => this.querySelector('.cfb-add-session-form__trigger')
    #cancel     = () => this.querySelector('.cfb-add-session-form__cancel')
    #close      = () => this.querySelector('.cfb-add-session-form__close')
    #form       = () => this.querySelector('form')
    #tagInput   = () => this.querySelector('.cfb-add-session-form__tag-input')
    #tagChips   = () => this.querySelector('.cfb-add-session-form__tag-chips')
    #tagsHidden = () => this.querySelector('input[name="tags"]')

    // ── Dialog open / close ───────────────────────────────────────

    #onTriggerClick = () => this.#dialog().showModal()

    #onCancelClick = () => this.#dialog().close()

    #onDialogClose = () => {
        this.#form().reset()
        this.#tags = []
        this.#syncChips()
    }

    // ── Tag picker ────────────────────────────────────────────────

    #onTagKeydown = (evt) => {
        if (evt.key !== 'Enter') return
        evt.preventDefault()
        this.#addTag(this.#tagInput().value)
    }

    #onTagInput = (evt) => {
        // "Known tags" are the datalist options in our own DOM - no need to
        // import the categorization vocabulary. A match (e.g. picked from the
        // dropdown) auto-adds; colour is resolved later by <cfb-label>.
        const labelValue = evt.target.value.trim()
        if (!labelValue) return
        const known = [...this.querySelectorAll('#cfb-tag-options option')]
            .some(opt => opt.value.toLowerCase() === labelValue.toLowerCase())
        if (known) this.#addTag(labelValue)
    }

    #onChipRemove = (evt) => {
        // <cfb-tag data-removable> (design system) emits the intent; we own the mutation.
        this.#tags = this.#tags.filter(t => t.label !== evt.detail.value)
        this.#syncChips()
    }

    #addTag(raw) {
        const label = raw.trim()
        if (!label) return
        if (this.#tags.some(t => t.label.toLowerCase() === label.toLowerCase())) return
        // We track the label only; the colour is Session Categorization's job,
        // applied at render time by <cfb-label>.
        this.#tags.push({ label })
        this.#tagInput().value = ''
        this.#syncChips()
    }

    #syncChips() {
        this.#tagsHidden().value = this.#tags.map(t => t.label).join(',')
        this.#tagChips().innerHTML = this.#tags.map(t => `
            <cfb-label data-label="${t.label}" data-removable></cfb-label>
        `).join('')
    }

    // ── Form submit ───────────────────────────────────────────────

    #onSubmit = (evt) => {
        evt.preventDefault()
        evt.stopPropagation()

        const form = this.#form()

        // <cfb-session-format> participates here: if required and unselected, its
        // ElementInternals validity makes checkValidity() false and
        // reportValidity() shows a native message anchored to the tiles.
        if (!form.checkValidity()) {
            form.reportValidity()
            return
        }

        const data = new FormData(form)

        const session = {
            id: crypto.randomUUID(),
            title: data.get('title'),
            day: data.get('day'),
            room: data.get('room'),
            sessionType: data.get('session-type'), // supplied by <cfb-session-format>
            startTime: data.get('start-time'),
            tags: [...this.#tags],
            attendees: parseSpeaker(data.get('speaker') ?? ''),
        }

        this.dispatchEvent(cfbSessionCreated(session))

        form.reset()
        this.#tags = []
        this.#syncChips()
        this.#dialog().close()
    }

    #render() {
        this.innerHTML = `
            <button class="cfb-add-session-form__trigger" aria-haspopup="dialog">
                + Add Session
            </button>
            <dialog class="cfb-add-session-form__dialog" aria-label="Add a new session" closedby="any">
                <div class="cfb-add-session-form__card">

                    <div class="cfb-add-session-form__header">
                        <h2 class="cfb-add-session-form__title">Add Session</h2>
                        <button type="button" class="cfb-add-session-form__close" aria-label="Close dialog">✕</button>
                    </div>

                    <form class="cfb-add-session-form__form">

                        <fieldset class="cfb-add-session-form__group">
                            <legend>Session details</legend>

                            <label for="cfb-title" data-required>Title</label>
                            <input id="cfb-title" name="title" type="text" required minlength="5"
                                   placeholder="e.g. Web Components Deep Dive"/>

                            <label for="cfb-day" data-required>Day</label>
                            <select id="cfb-day" name="day" required>
                                <option value="">- select a day -</option>
                                <option value="Wednesday">Wednesday</option>
                                <option value="Thursday">Thursday</option>
                                <option value="Friday">Friday</option>
                            </select>

                            <label for="cfb-room" data-required>Room</label>
                            <input id="cfb-room" name="room" type="text"
                                   list="cfb-room-options" required placeholder="e.g. Track A"/>
                            <datalist id="cfb-room-options">
                                <option value="Main Hall">
                                <option value="Track A">
                                <option value="Track B">
                                <option value="Workshop Room">
                                <option value="Lounge">
                            </datalist>

                            <label for="cfb-start-time" data-required>Start time</label>
                            <input id="cfb-start-time" name="start-time" type="time" required/>
                        </fieldset>

                        <fieldset class="cfb-add-session-form__group">
                            <legend>Session format *</legend>
                            <cfb-session-format name="session-type" required></cfb-session-format>
                        </fieldset>

                        <fieldset class="cfb-add-session-form__group">
                            <legend>Additional info</legend>

                            <label for="cfb-tag-input">Tags</label>
                            <div class="cfb-add-session-form__tag-picker">
                                <div class="cfb-add-session-form__tag-chips"></div>
                                <input id="cfb-tag-input" class="cfb-add-session-form__tag-input"
                                       type="text" list="cfb-tag-options"
                                       placeholder="Pick or type a tag…" autocomplete="off"/>
                                <datalist id="cfb-tag-options">
                                    <option value="Frontend">
                                    <option value="Backend">
                                    <option value="Architecture">
                                    <option value="Testing">
                                    <option value="Keynote">
                                    <option value="Workshop">
                                    <option value="A11y">
                                    <option value="Data">
                                    <option value="Talk">
                                </datalist>
                            </div>
                            <input type="hidden" name="tags"/>

                            <label for="cfb-speaker">Speaker</label>
                            <input id="cfb-speaker" name="speaker" type="text"
                                   placeholder="e.g. Alice Kent"/>
                        </fieldset>

                        <div class="cfb-add-session-form__actions">
                            <button type="button" class="cfb-add-session-form__cancel">Cancel</button>
                            <button type="submit" class="cfb-add-session-form__submit">+ Add session</button>
                        </div>

                    </form>
                </div>
            </dialog>
        `
    }
}
