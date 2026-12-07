// Step 6 - same edit form as Step 5, but the session-format radios are replaced
// by <cfb-session-format> (owned by Session Categorization, composed here).
// populate() preselects the format via el.value = ...
import { cfbSessionUpdated } from './session-events.js'

function parseSpeaker(raw) {
    const name = raw.trim()
    if (!name) return []
    const initials = name.split(/\s+/).map(p => p[0]?.toUpperCase() ?? '').join('')
    return [{ initials, name }]
}

export class CfbEditSessionForm extends HTMLElement {
    static elementName = 'cfb-edit-session-form'

    #session = null
    #tags = []

    connectedCallback() {
        this.#render()
        this.addEventListener('submit',     this.#onSubmit)
        this.#cancel().addEventListener('click', this.#onCancel)
        this.#tagInput().addEventListener('keydown', this.#onTagKeydown)
        this.#tagInput().addEventListener('input', this.#onTagInput)
        this.#tagChips().addEventListener('cfb-dismiss', this.#onChipRemove)
    }

    disconnectedCallback() {
        this.removeEventListener('submit', this.#onSubmit)
        this.#cancel().removeEventListener('click', this.#onCancel)
        this.#tagInput().removeEventListener('keydown', this.#onTagKeydown)
        this.#tagInput().removeEventListener('input', this.#onTagInput)
        this.#tagChips().removeEventListener('cfb-dismiss', this.#onChipRemove)
    }

    // Called by cfb-session-card before it triggers the flip.
    populate(session) {
        this.#session = session
        const form = this.#form()
        form.elements.title.value = session.title ?? ''
        form.elements.day.value = session.day ?? ''
        form.elements.room.value = session.room ?? ''
        form.elements['start-time'].value = session.startTime ?? ''
        form.elements.speaker.value = session.attendees?.[0]?.name ?? ''

        // Preselect the custom control - it exposes a value setter.
        this.#sessionFormat().value = session.sessionType ?? ''

        this.#tags = Array.isArray(session.tags) ? session.tags.map(t => ({ ...t })) : []
        this.#syncChips()
    }

    // Called by cfb-session-card after the flip-back completes.
    reset() {
        this.#form()?.reset()  // fires formResetCallback on <cfb-session-format> too
        this.#session = null
        this.#tags = []
        this.#syncChips()
    }

    // ── DOM helpers ───────────────────────────────────────────────

    #form        = () => this.querySelector('form')
    #cancel      = () => this.querySelector('.cfb-edit-form__cancel')
    #sessionFormat = () => this.querySelector('cfb-session-format')
    #tagInput    = () => this.querySelector('.cfb-edit-form__tag-input')
    #tagChips    = () => this.querySelector('.cfb-edit-form__tag-chips')
    #tagsHidden  = () => this.querySelector('input[name="tags"]')

    // ── Tag picker ────────────────────────────────────────────────

    #onTagKeydown = (evt) => {
        if (evt.key !== 'Enter') return
        evt.preventDefault()
        this.#addTag(this.#tagInput().value)
    }

    #onTagInput = (evt) => {
        // Known tags come from our own datalist DOM, not a cross-capability
        // import; colour is resolved later by <cfb-label>.
        const labelValue = evt.target.value.trim()
        if (!labelValue) return
        const known = [...this.querySelectorAll('#cfb-edit-tag-options option')]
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
        // Label only; <cfb-label> resolves the colour at render time.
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

    // ── Submit / cancel ───────────────────────────────────────────

    #onSubmit = (evt) => {
        evt.preventDefault()
        evt.stopPropagation()

        const form = this.#form()
        if (!form.checkValidity()) {
            form.reportValidity()
            return
        }

        const data = new FormData(form)
        const speaker = data.get('speaker') ?? ''

        const updated = {
            ...this.#session,
            title: data.get('title'),
            day: data.get('day'),
            room: data.get('room'),
            sessionType: data.get('session-type'),
            startTime: data.get('start-time'),
            tags: [...this.#tags],
            attendees: speaker.trim() ? parseSpeaker(speaker) : (this.#session?.attendees ?? []),
        }

        this.dispatchEvent(new CustomEvent('cfb-edit-saved', {
            bubbles: true,
            detail: { sessionUpdatedEvent: cfbSessionUpdated(updated) },
        }))
    }

    #onCancel = () => {
        this.dispatchEvent(new CustomEvent('cfb-edit-cancelled', { bubbles: true }))
    }

    // ── Template ──────────────────────────────────────────────────

    #render() {
        this.innerHTML = `
            <form class="cfb-edit-form">
                <header class="cfb-edit-form__header">
                    <h3 class="cfb-edit-form__title">Edit Session</h3>
                </header>

                <div class="cfb-edit-form__body">
                    <div class="cfb-edit-form__row">
                        <label class="cfb-edit-form__label" for="cfb-edit-title">Title</label>
                        <input id="cfb-edit-title" class="cfb-edit-form__input" name="title"
                               type="text" required minlength="5"/>
                    </div>

                    <div class="cfb-edit-form__row">
                        <label class="cfb-edit-form__label" for="cfb-edit-day">Day</label>
                        <select id="cfb-edit-day" class="cfb-edit-form__input" name="day" required>
                            <option value="">- select a day -</option>
                            <option value="Wednesday">Wednesday</option>
                            <option value="Thursday">Thursday</option>
                            <option value="Friday">Friday</option>
                        </select>
                    </div>

                    <div class="cfb-edit-form__row">
                        <label class="cfb-edit-form__label" for="cfb-edit-room">Room</label>
                        <input id="cfb-edit-room" class="cfb-edit-form__input" name="room"
                               type="text" list="cfb-edit-room-options" required/>
                        <datalist id="cfb-edit-room-options">
                            <option value="Main Hall">
                            <option value="Track A">
                            <option value="Track B">
                            <option value="Workshop Room">
                            <option value="Lounge">
                        </datalist>
                    </div>

                    <div class="cfb-edit-form__row">
                        <label class="cfb-edit-form__label" for="cfb-edit-start-time">Start time</label>
                        <input id="cfb-edit-start-time" class="cfb-edit-form__input"
                               name="start-time" type="time" required/>
                    </div>

                    <fieldset class="cfb-edit-form__radio-group">
                        <legend>Session format *</legend>
                        <cfb-session-format name="session-type" required></cfb-session-format>
                    </fieldset>

                    <div class="cfb-edit-form__row">
                        <label class="cfb-edit-form__label" for="cfb-edit-tag-input">Tags</label>
                        <div class="cfb-edit-form__tag-chips"></div>
                        <input id="cfb-edit-tag-input" class="cfb-edit-form__input cfb-edit-form__tag-input"
                               type="text" list="cfb-edit-tag-options"
                               placeholder="Pick or type a tag…" autocomplete="off"/>
                        <datalist id="cfb-edit-tag-options">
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
                        <input type="hidden" name="tags"/>
                    </div>

                    <div class="cfb-edit-form__row">
                        <label class="cfb-edit-form__label" for="cfb-edit-speaker">Speaker</label>
                        <input id="cfb-edit-speaker" class="cfb-edit-form__input" name="speaker" type="text"/>
                    </div>
                </div>

                <footer class="cfb-edit-form__actions">
                    <button type="button" class="cfb-edit-form__cancel">Cancel</button>
                    <button type="submit" class="cfb-edit-form__save">Save changes</button>
                </footer>
            </form>
        `
    }
}
