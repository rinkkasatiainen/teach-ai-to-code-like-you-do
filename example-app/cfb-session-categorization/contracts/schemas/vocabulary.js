import { expect } from 'chai'

/** One topic-label → colour-token entry. */
export const labelEntrySchema = {
  label: (value) => expect(value).to.be.a('string').and.not.be.empty,
  color: (value) => expect(value).to.be.a('string').and.not.be.empty,
}

/** One session-format → emoji entry. */
export const formatEntrySchema = {
  format: (value) => expect(value).to.be.a('string').and.not.be.empty,
  emoji: (value) => expect(value).to.be.a('string').and.not.be.empty,
}
