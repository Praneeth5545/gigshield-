/**
 * GigShield Behavioral Baseline Engine
 *
 * Learns a worker's usual working pattern from session history.
 * Used to generate "passive" claim candidates when a worker did NOT
 * log in during a disruption window but historically would have.
 */

const Session = require("../models/Session");

/**
 * Get a worker's typical working hours (24-hr format)
 * Returns { usualLoginHour, usualLogoutHour, avgDailyHours, confidence }
 */
const getWorkerBaseline = async (workerId) => {
  // Get last 30 sessions
  const sessions = await Session.find({ workerId })
    .sort({ loginTime: -1 })
    .limit(30);

  if (sessions.length < 3) {
    // Default baseline: 10am–10pm
    return { usualLoginHour: 10, usualLogoutHour: 22, avgDailyHours: 8, confidence: "low" };
  }

  const loginHours = sessions.map((s) => new Date(s.loginTime).getHours());
  const logoutHours = sessions
    .filter((s) => s.logoutTime)
    .map((s) => new Date(s.logoutTime).getHours());

  const avgLogin = Math.round(loginHours.reduce((a, b) => a + b, 0) / loginHours.length);
  const avgLogout =
    logoutHours.length > 0
      ? Math.round(logoutHours.reduce((a, b) => a + b, 0) / logoutHours.length)
      : 22;

  const avgDailyHours = parseFloat(
    (sessions.reduce((acc, s) => {
      const dur = s.logoutTime
        ? (new Date(s.logoutTime) - new Date(s.loginTime)) / 3600000
        : 8;
      return acc + Math.min(dur, 16); // cap at 16hr
    }, 0) / sessions.length).toFixed(1)
  );

  return {
    usualLoginHour: avgLogin,
    usualLogoutHour: avgLogout,
    avgDailyHours,
    confidence: sessions.length >= 10 ? "high" : "medium",
  };
};

/**
 * Check if a worker would have been working during a disruption window
 * Used when the worker was NOT logged in
 *
 * @param {Object} worker
 * @param {Date} disruptionStart
 * @param {Date} disruptionEnd
 * @returns {Object} { wouldHaveWorked, estimatedOverlapHours }
 */
const checkPassiveEligibility = async (worker, disruptionStart, disruptionEnd) => {
  const baseline = await getWorkerBaseline(worker._id);

  const disruptStart = new Date(disruptionStart);
  const disruptHour = disruptStart.getHours();
  const disruptEnd = disruptionEnd ? new Date(disruptionEnd) : new Date(disruptStart.getTime() + 2 * 3600000);

  // Check if disruption window overlaps usual working hours
  const activeStart = baseline.usualLoginHour;
  const activeEnd = baseline.usualLogoutHour;

  // Simple overlap check
  const disruptStartHour = disruptStart.getHours();
  const disruptEndHour = disruptEnd.getHours();

  const overlapStart = Math.max(disruptStartHour, activeStart);
  const overlapEnd = Math.min(disruptEndHour, activeEnd);
  const overlapHours = Math.max(0, overlapEnd - overlapStart);

  const wouldHaveWorked = overlapHours > 0 && baseline.confidence !== "low";

  return {
    wouldHaveWorked,
    estimatedOverlapHours: parseFloat(overlapHours.toFixed(2)),
    baseline,
  };
};

module.exports = { getWorkerBaseline, checkPassiveEligibility };
