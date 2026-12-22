const DAYS_PER_MONTH = 30;

// Compares running a resource all day with running it only for the hours it is needed.
function estimate(hourlyRate, hoursPerDay) {
  if (!Number.isFinite(hourlyRate) || hourlyRate < 0) {
    throw new RangeError('rate must be a number of 0 or more');
  }
  if (!Number.isFinite(hoursPerDay) || hoursPerDay < 0 || hoursPerDay > 24) {
    throw new RangeError('hours must be a number from 0 to 24');
  }
  const round = (value) => Math.round(value * 100) / 100;
  const alwaysOn = round(hourlyRate * 24 * DAYS_PER_MONTH);
  const scheduled = round(hourlyRate * hoursPerDay * DAYS_PER_MONTH);
  return { alwaysOn, scheduled, saving: round(alwaysOn - scheduled) };
}

module.exports = { estimate };
