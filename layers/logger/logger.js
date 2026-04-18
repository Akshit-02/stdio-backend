const { LOG_LEVEL = "ERROR" } = process.env;

const log = (...args) => {
  if (LOG_LEVEL === "DEBUG" || LOG_LEVEL === "INFO") {
    console.log(`🔥 ~ `, ...args);
  }
};

const error = (...args) => {
  if (LOG_LEVEL === "INFO" || LOG_LEVEL === "ERROR") {
    console.log(`⛔️ ~ `, ...args);
  }
};

export default { log, error };
