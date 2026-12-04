import dayjs from 'dayjs'

export interface DateShift {
  days?: number
  months?: number
  years?: number
}

/**
 * Returns today's date shifted by the given amount, formatted with a dayjs pattern.
 * @example formatShiftedDate({ days: 7 }, 'MM/DD/YYYY') // a week from today
 * @example formatShiftedDate({ months: -1 })             // a month ago, as YYYY-MM-DD
 */
export const formatShiftedDate = ({ days = 0, months = 0, years = 0 }: DateShift, format = 'YYYY-MM-DD'): string =>
  dayjs().add(days, 'day').add(months, 'month').add(years, 'year').format(format)
