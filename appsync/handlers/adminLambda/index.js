import Logger from "/opt/nodejs/logger.js";

export const handler = async (event) => {
  const { fieldName } = event;

  try {
    switch (fieldName) {
      default:
        throw new Error(`Unknown field: ${fieldName}`);
    }
  } catch (error) {
    Logger.error(error);
    return error;
  }
};
