const requestCounts = {};
const limit = 5;
const windowMS = 60 * 1000;

// Cleanup expired IP entries every 60 seconds
setInterval(() => {
  const currentTime = Date.now();

  Object.keys(requestCounts).forEach((ipAddress) => {
    const elapsedTime =
      currentTime - requestCounts[ipAddress].startTime;

    if (elapsedTime >= windowMS) {
      delete requestCounts[ipAddress];
    }
  });
}, windowMS).unref();

const rateLimiter = (req, res, next) => {
  const ipAddress = req.ip;
  const currentTime = Date.now();

  if (!requestCounts[ipAddress]) {
    requestCounts[ipAddress] = {
      count: 1,
      startTime: currentTime,
    };
  } else {
    const remainingTime =
      currentTime - requestCounts[ipAddress].startTime;

    if (remainingTime < windowMS) {
      if (requestCounts[ipAddress].count < limit) {
        requestCounts[ipAddress].count++;
      } else {
        return res.status(429).json({
          message: 'Too many requests. Please try again later.',
        });
      }
    } else {
      requestCounts[ipAddress] = {
        count: 1,
        startTime: currentTime,
      };
    }
  }

  console.log(requestCounts);

  next();
};

export default rateLimiter;
