let schedules = new Map()

export default function createScheduleStore() {
  return {
    async saveSchedule(schedule) {
      schedules.set(schedule.eventId, schedule)
    },
    async getSchedule(eventId) {
      return schedules.get(eventId) ?? null
    },
  }
}

export function resetForTests() {
  schedules = new Map()
}
